#!/usr/bin/env node
/**
 * Migrate product Media Library files from local /uploads → Cloudflare R2
 * and update Strapi `files` rows (url + formats + provider).
 *
 * Usage (from strapi/):
 *   node scripts/migrate-product-media-to-r2.mjs
 *   node scripts/migrate-product-media-to-r2.mjs --force
 *   node scripts/migrate-product-media-to-r2.mjs --concurrency=12
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createReadStream } from 'node:fs'
import { createRequire } from 'node:module'
import pg from 'pg'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const strapiRoot = path.resolve(__dirname, '..')
const uploadsRoot = path.join(strapiRoot, 'public', 'uploads')
const manifestPath = path.join(__dirname, 'product-media-r2-manifest.json')

const require = createRequire(path.join(strapiRoot, 'package.json'))
const { S3Client, PutObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3')

function loadEnv() {
  const envPath = path.join(strapiRoot, '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    let val = m[2]
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (!(m[1] in process.env)) process.env[m[1]] = val
  }
}

function mimeOf(filename) {
  const ext = path.extname(filename).toLowerCase()
  const map = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
  }
  return map[ext] || 'application/octet-stream'
}

function basenameFromUrl(url) {
  if (!url) return null
  try {
    if (url.startsWith('http')) return path.basename(new URL(url).pathname)
  } catch {
    /* ignore */
  }
  return path.basename(String(url).split('?')[0])
}

function parseConcurrency() {
  const arg = process.argv.find((a) => a.startsWith('--concurrency='))
  if (arg) return Math.max(1, Number(arg.split('=')[1]) || 8)
  return 10
}

async function mapPool(items, concurrency, worker) {
  const results = new Array(items.length)
  let next = 0
  async function run() {
    while (next < items.length) {
      const i = next++
      results[i] = await worker(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => run()))
  return results
}

async function objectExists(client, bucket, key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
    return true
  } catch {
    return false
  }
}

async function putFile(s3, bucket, key, localPath, force) {
  if (!fs.existsSync(localPath)) {
    return { status: 'missing', key }
  }
  if (!force && (await objectExists(s3, bucket, key))) {
    return { status: 'skipped', key }
  }
  const stat = fs.statSync(localPath)
  // Prefer buffer for parallel uploads (avoids too many open FDs)
  const body = fs.readFileSync(localPath)
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: mimeOf(key),
      ContentLength: stat.size,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  )
  return { status: 'uploaded', key, bytes: stat.size }
}

async function migrateOne(s3, bucket, publicUrl, force, file) {
  const mainName = basenameFromUrl(file.url)
  if (!mainName) {
    return { ok: false, missing: [{ id: file.id, reason: 'no url' }] }
  }

  const stats = { uploaded: [], skipped: [], missing: [] }
  const mainPut = await putFile(s3, bucket, mainName, path.join(uploadsRoot, mainName), force)
  stats[mainPut.status === 'uploaded' ? 'uploaded' : mainPut.status === 'skipped' ? 'skipped' : 'missing'].push(
    mainPut.status === 'missing' ? { id: file.id, key: mainName } : mainPut,
  )
  if (mainPut.status === 'missing') {
    return { ok: false, ...stats }
  }

  let formats = file.formats
  if (typeof formats === 'string') {
    try {
      formats = JSON.parse(formats)
    } catch {
      formats = null
    }
  }

  const nextFormats = formats && typeof formats === 'object' ? { ...formats } : null
  if (nextFormats) {
    for (const [size, meta] of Object.entries(nextFormats)) {
      if (!meta || typeof meta !== 'object') continue
      const fmtName = basenameFromUrl(meta.url) || `${meta.hash || ''}${meta.ext || ''}`
      if (!fmtName) continue
      const fmtPut = await putFile(s3, bucket, fmtName, path.join(uploadsRoot, fmtName), force)
      if (fmtPut.status === 'uploaded') stats.uploaded.push(fmtPut)
      else if (fmtPut.status === 'skipped') stats.skipped.push(fmtPut)
      else stats.missing.push({ id: file.id, key: fmtName, size })
      nextFormats[size] = {
        ...meta,
        url: `${publicUrl}/${fmtName}`,
      }
    }
  }

  return {
    ok: true,
    id: file.id,
    url: `${publicUrl}/${mainName}`,
    formats: nextFormats,
    ...stats,
  }
}

async function main() {
  loadEnv()
  const force = process.argv.includes('--force')
  const concurrency = parseConcurrency()
  const endpoint = process.env.R2_ENDPOINT
  const bucket = process.env.R2_BUCKET
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_ACCESS_SECRET
  const publicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')

  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicUrl) {
    console.error('Missing R2_* env vars')
    process.exit(1)
  }
  if (!fs.existsSync(uploadsRoot)) {
    console.error('Uploads folder missing:', uploadsRoot)
    process.exit(1)
  }

  const s3 = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  })

  const db = new pg.Pool({
    host: process.env.DATABASE_HOST || '127.0.0.1',
    port: Number(process.env.DATABASE_PORT || 5432),
    database: process.env.DATABASE_NAME || 'strapi',
    user: process.env.DATABASE_USERNAME || 'strapi',
    password: process.env.DATABASE_PASSWORD || 'strapi',
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    max: Math.min(concurrency, 10),
  })

  const { rows: files } = await db.query(`
    SELECT DISTINCT f.id, f.name, f.hash, f.ext, f.mime, f.url, f.formats, f.provider
    FROM files f
    JOIN files_related_mph r ON r.file_id = f.id
    WHERE f.provider = 'local'
      AND r.related_type = 'api::product.product'
      AND r.field IN ('cover', 'gallery')
    ORDER BY f.id
  `)

  console.log(`Product media files still local: ${files.length}`)
  console.log(`Bucket: ${bucket}  concurrency: ${concurrency}`)

  let done = 0
  const uploaded = []
  const skipped = []
  const missing = []
  const updated = []

  await mapPool(files, concurrency, async (file) => {
    const result = await migrateOne(s3, bucket, publicUrl, force, file)
    uploaded.push(...(result.uploaded || []))
    skipped.push(...(result.skipped || []))
    missing.push(...(result.missing || []))

    if (result.ok) {
      await db.query(
        `UPDATE files
         SET url = $1,
             provider = 'aws-s3',
             formats = $2::jsonb,
             updated_at = NOW()
         WHERE id = $3`,
        [result.url, result.formats ? JSON.stringify(result.formats) : null, result.id],
      )
      updated.push({ id: result.id, url: result.url })
    }

    done++
    if (done % 25 === 0 || done === files.length) {
      console.log(
        `  … ${done}/${files.length}  uploaded=${uploaded.length} skipped=${skipped.length} missing=${missing.length}`,
      )
    }
  })

  await db.end()

  const manifest = {
    uploadedAt: new Date().toISOString(),
    publicUrl,
    bucket,
    counts: {
      files: files.length,
      dbUpdated: updated.length,
      objectsUploaded: uploaded.length,
      objectsSkipped: skipped.length,
      missing: missing.length,
    },
    missing,
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))

  console.log(`\nDone.`)
  console.log(`  DB rows updated: ${updated.length}`)
  console.log(`  R2 uploaded:     ${uploaded.length}`)
  console.log(`  R2 skipped:      ${skipped.length}`)
  console.log(`  Missing local:   ${missing.length}`)
  console.log(`Manifest: ${manifestPath}`)
  if (updated[0]) console.log(`Example: ${updated[0].url}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
