import type { Core } from '@strapi/strapi';
import fs from 'fs';
import path from 'path';

function assetsRoot() {
  return path.resolve(process.cwd(), '..', 'web_origin', 'public', 'assets');
}

function mimeOf(file: string) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

async function uploadAsset(
  strapi: Core.Strapi,
  filename: string,
  cache: Map<string, number>,
): Promise<number | null> {
  if (!filename) return null;
  if (cache.has(filename)) return cache.get(filename)!;

  const existing = await strapi.db.query('plugin::upload.file').findOne({
    where: { name: filename },
  });
  if (existing?.id) {
    cache.set(filename, existing.id);
    return existing.id;
  }

  const absolutePath = path.join(assetsRoot(), filename);
  if (!fs.existsSync(absolutePath)) {
    strapi.log.warn(`[seed:contact-media] missing ${filename}`);
    return null;
  }

  const stats = fs.statSync(absolutePath);
  try {
    const uploaded = await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name: filename,
          alternativeText: filename,
          caption: `Contact / ${filename}`,
        },
      },
      files: {
        filepath: absolutePath,
        originalFilename: filename,
        mimetype: mimeOf(filename),
        size: stats.size,
      },
    });
    const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    const id = file?.id as number | undefined;
    if (id) cache.set(filename, id);
    return id ?? null;
  } catch (err) {
    strapi.log.warn(`[seed:contact-media] upload failed ${filename}: ${err}`);
    return null;
  }
}

/**
 * Upload Contact banner image to Media Library (R2) and attach.
 * Skip if banner.image set unless SEED_CONTACT_MEDIA=force.
 */
export async function seedContactMedia(strapi: Core.Strapi) {
  if (process.env.SEED_CONTACT_MEDIA === 'skip') {
    strapi.log.info('[seed] SEED_CONTACT_MEDIA=skip');
    return;
  }

  if (!fs.existsSync(assetsRoot())) {
    strapi.log.warn(
      '[seed:contact-media] assets folder missing — will only link existing Media Library files',
    );
  }

  const contact = await strapi.documents('api::contact.contact').findFirst({
    locale: 'en',
    populate: {
      banner: { populate: ['image'] },
    } as any,
  });

  if (!contact?.documentId) {
    strapi.log.warn('[seed:contact-media] contact missing — skip');
    return;
  }

  const force = process.env.SEED_CONTACT_MEDIA === 'force';
  if (!force && (contact as any).banner?.image) {
    strapi.log.info('[seed] contact media already attached — skip (SEED_CONTACT_MEDIA=force to redo)');
    return;
  }

  const cache = new Map<string, number>();
  const image = await uploadAsset(
    strapi,
    '69d87c747245b11e90bcb18b_Contact-one-banner.webp',
    cache,
  );

  if (!image) {
    strapi.log.warn('[seed:contact-media] banner image upload failed — skip');
    return;
  }

  const c = contact as any;
  const data = {
    banner: {
      eyebrow: c.banner?.eyebrow,
      title: c.banner?.title,
      image,
    },
  };

  for (const code of ['en', 'tr', 'ar', 'ru'] as const) {
    await strapi.documents('api::contact.contact').update({
      documentId: contact.documentId,
      locale: code,
      status: 'published',
      data: data as any,
    });
  }

  strapi.log.info(`[seed] contact media attached (${cache.size} files in Media Library)`);
}
