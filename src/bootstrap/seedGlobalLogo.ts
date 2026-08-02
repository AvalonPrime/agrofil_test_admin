import type { Core } from '@strapi/strapi';
import fs from 'fs';
import path from 'path';

const LOGO_FILENAME = 'agrofil-logo-light.png';

function brandRoot() {
  return path.resolve(process.cwd(), 'data', 'brand');
}

function mimeOf(file: string) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

async function uploadLogo(strapi: Core.Strapi): Promise<number | null> {
  const existing = await strapi.db.query('plugin::upload.file').findOne({
    where: { name: LOGO_FILENAME },
  });
  if (existing?.id) {
    return existing.id as number;
  }

  const absolutePath = path.join(brandRoot(), LOGO_FILENAME);
  if (!fs.existsSync(absolutePath)) {
    strapi.log.warn(`[seed:global-logo] missing ${absolutePath}`);
    return null;
  }

  const stats = fs.statSync(absolutePath);
  try {
    const uploaded = await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name: LOGO_FILENAME,
          alternativeText: 'Agrofil',
          caption: 'Global / site logo',
        },
      },
      files: {
        filepath: absolutePath,
        originalFilename: LOGO_FILENAME,
        mimetype: mimeOf(LOGO_FILENAME),
        size: stats.size,
      },
    });
    const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    return (file?.id as number | undefined) ?? null;
  } catch (err) {
    strapi.log.warn(`[seed:global-logo] upload failed: ${err}`);
    return null;
  }
}

/**
 * Attach site logo to Global single type (shared across locales).
 * Skip if logo already set unless SEED_GLOBAL_LOGO=force.
 */
export async function seedGlobalLogo(strapi: Core.Strapi) {
  if (process.env.SEED_GLOBAL_LOGO === 'skip') {
    strapi.log.info('[seed] SEED_GLOBAL_LOGO=skip');
    return;
  }

  const global = await strapi.documents('api::global.global').findFirst({
    locale: 'en',
    populate: ['logo'] as any,
  });

  if (!global?.documentId) {
    strapi.log.warn('[seed:global-logo] global missing — skip');
    return;
  }

  const force = process.env.SEED_GLOBAL_LOGO === 'force';
  if (!force && (global as { logo?: unknown }).logo) {
    strapi.log.info('[seed] global logo already attached — skip (SEED_GLOBAL_LOGO=force to redo)');
    return;
  }

  const logoId = await uploadLogo(strapi);
  if (!logoId) {
    strapi.log.warn('[seed:global-logo] upload/link failed — skip');
    return;
  }

  await strapi.documents('api::global.global').update({
    documentId: global.documentId,
    locale: 'en',
    status: 'published',
    data: { logo: logoId } as any,
  });

  strapi.log.info('[seed] global logo attached');
}
