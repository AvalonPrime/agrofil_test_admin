#!/usr/bin/env node
/**
 * Upload Home page media from web_origin/public/assets → Cloudflare R2.
 *
 * Usage (from strapi/):
 *   node scripts/migrate-home-media-to-r2.mjs
 *
 * Requires R2_* in .env. Keys are stored as `assets/<filename>` so public URL is:
 *   ${R2_PUBLIC_URL}/assets/<filename>
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createReadStream } from 'node:fs'
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const strapiRoot = path.resolve(__dirname, '..')
const assetsRoot = path.resolve(strapiRoot, '..', 'web_origin', 'public', 'assets')
const manifestPath = path.resolve(strapiRoot, 'scripts', 'home-media-r2-manifest.json')

function loadEnv() {
  const envPath = path.join(strapiRoot, '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    const key = m[1]
    let val = m[2]
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (!(key in process.env)) process.env[key] = val
  }
}

function mimeOf(file) {
  const ext = path.extname(file).toLowerCase()
  const map = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.otf': 'font/otf',
    '.ttf': 'font/ttf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
  }
  return map[ext] || 'application/octet-stream'
}

/** Collect Home media paths from Vue/CSS (same logic as discovery). */
function collectHomeAssetPaths() {
  const re = /\/assets\/[^\s"'\)\,]+/g
  const files = new Set()
  const sectionDir = path.resolve(strapiRoot, '..', 'web_origin', 'app', 'components', 'sections')
  const cssPath = path.resolve(
    strapiRoot,
    '..',
    'web_origin',
    'public',
    'assets',
    'css',
    'harvestam.webflow.shared.5ced799cc.css',
  )

  const vueFiles = fs
    .readdirSync(sectionDir)
    .filter((f) => /^Home.*\.vue$/.test(f) || f === 'TrustedSection.vue' || f === 'CtaSection.vue')
    .map((f) => path.join(sectionDir, f))

  for (const file of [...vueFiles, cssPath]) {
    if (!fs.existsSync(file)) continue
    const text = fs.readFileSync(file, 'utf8')
    for (const match of text.matchAll(re)) {
      let p = match[0]
      try {
        p = decodeURIComponent(p)
      } catch {
        /* keep raw */
      }
      if (p.includes(',/')) continue
      files.add(p)
    }
  }

  // Hero video sources (comma-joined in data-video-urls)
  for (const name of [
    '69d4f1d47d770a31c4ca3826_168401-839220651_medium_mp4.mp4',
    '69d4f1d47d770a31c4ca3826_168401-839220651_medium_webm.webm',
    '69d4f1d47d770a31c4ca3826_168401-839220651_medium_poster.0000000.jpg',
    '69dcb1e13b7796e93cb90166_CTA-image.webp',
    '69e5d07870644466e9f3872c_Rectangle-1.webp',
  ]) {
    files.add(`/assets/${name}`)
  }

  return [...files].sort()
}

/** Every file under public/assets (UI icons, fonts, images). */
function collectAllAssetPaths() {
  const files = []
  const walk = (dir, prefix = '') => {
    for (const name of fs.readdirSync(dir)) {
      if (name.startsWith('.')) continue
      const abs = path.join(dir, name)
      const rel = prefix ? `${prefix}/${name}` : name
      if (fs.statSync(abs).isDirectory()) {
        // Skip large CSS bundles — site still loads them from Nuxt
        if (name === 'css') continue
        walk(abs, rel)
      } else {
        files.push(`/assets/${rel}`)
      }
    }
  }
  walk(assetsRoot)
  return files.sort()
}

async function objectExists(client, bucket, key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
    return true
  } catch {
    return false
  }
}

async function main() {
  loadEnv()
  const endpoint = process.env.R2_ENDPOINT
  const bucket = process.env.R2_BUCKET
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_ACCESS_SECRET
  const publicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')

  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    console.error('Missing R2_* env vars in strapi/.env')
    process.exit(1)
  }
  if (!fs.existsSync(assetsRoot)) {
    console.error('Assets folder not found:', assetsRoot)
    process.exit(1)
  }

  const client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  })

  const all = process.argv.includes('--all')
  const paths = all ? collectAllAssetPaths() : collectHomeAssetPaths()
  const force = process.argv.includes('--force')
  const uploaded = []
  const skipped = []
  const missing = []

  console.log(`${all ? 'All' : 'Home'} assets to sync: ${paths.length}`)
  console.log(`Bucket: ${bucket}  prefix: assets/`)

  for (const webPath of paths) {
    const filename = webPath.replace(/^\/assets\//, '')
    const localPath = path.join(assetsRoot, filename)
    const key = `assets/${filename}`

    if (!fs.existsSync(localPath)) {
      missing.push(webPath)
      console.warn(`  miss  ${webPath}`)
      continue
    }

    if (!force && (await objectExists(client, bucket, key))) {
      skipped.push(webPath)
      continue
    }

    const body = createReadStream(localPath)
    const stat = fs.statSync(localPath)
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: mimeOf(filename),
        ContentLength: stat.size,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
    uploaded.push({
      path: webPath,
      key,
      url: publicUrl ? `${publicUrl}/${key}` : null,
      bytes: stat.size,
    })
    console.log(`  put   ${key} (${stat.size} bytes)`)
  }

  const manifest = {
    uploadedAt: new Date().toISOString(),
    publicUrl,
    bucket,
    prefix: 'assets/',
    counts: {
      total: paths.length,
      uploaded: uploaded.length,
      skipped: skipped.length,
      missing: missing.length,
    },
    uploaded,
    skipped,
    missing,
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  console.log(`\nDone. uploaded=${uploaded.length} skipped=${skipped.length} missing=${missing.length}`)
  console.log(`Manifest: ${manifestPath}`)
  if (publicUrl) {
    console.log(`Example: ${publicUrl}/assets/${path.basename(paths[0] || 'x')}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
