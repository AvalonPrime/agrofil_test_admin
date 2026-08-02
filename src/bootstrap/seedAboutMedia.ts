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
    strapi.log.warn(`[seed:about-media] missing ${filename}`);
    return null;
  }

  const stats = fs.statSync(absolutePath);
  try {
    const uploaded = await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name: filename,
          alternativeText: filename,
          caption: `About / ${filename}`,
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
    strapi.log.warn(`[seed:about-media] upload failed ${filename}: ${err}`);
    return null;
  }
}

type TextItem = { title?: string; description?: string; slug?: string; name?: string; role?: string };

function textItems(items: any[] | undefined): TextItem[] {
  return (items || []).map((item) => ({
    title: item.title,
    description: item.description,
    slug: item.slug,
    name: item.name,
    role: item.role,
  }));
}

async function withMedia(
  strapi: Core.Strapi,
  items: TextItem[],
  fileMap: Record<string, string>,
  field: 'icon' | 'image' | 'photo',
  cache: Map<string, number>,
  keyField: 'slug' | 'name' = 'slug',
) {
  const out = [];
  for (const item of items) {
    const key = (keyField === 'slug' ? item.slug : item.slug || item.name) || '';
    const file = key ? fileMap[key] : undefined;
    const mediaId = file ? await uploadAsset(strapi, file, cache) : null;
    out.push({
      ...item,
      ...(mediaId ? { [field]: mediaId } : {}),
    });
  }
  return out;
}

/**
 * Upload About images into Media Library (R2) and attach to About single type.
 * Skip if hero.imageLeft already set unless SEED_ABOUT_MEDIA=force.
 */
export async function seedAboutMedia(strapi: Core.Strapi) {
  if (process.env.SEED_ABOUT_MEDIA === 'skip') {
    strapi.log.info('[seed] SEED_ABOUT_MEDIA=skip');
    return;
  }

  if (!fs.existsSync(assetsRoot())) {
    strapi.log.warn(
      '[seed:about-media] assets folder missing — will only link existing Media Library files',
    );
  }

  const about = await strapi.documents('api::about.about').findFirst({
    locale: 'en',
    populate: {
      hero: { populate: ['imageLeft'] },
      impact: true,
      mission: true,
      choose: { populate: ['items'] },
      grow: { populate: ['items'] },
      quality: { populate: ['items'] },
      insights: true,
      team: { populate: ['members'] },
    } as any,
  });

  if (!about?.documentId) {
    strapi.log.warn('[seed:about-media] about missing — skip');
    return;
  }

  const force = process.env.SEED_ABOUT_MEDIA === 'force';
  if (!force && (about as any).hero?.imageLeft) {
    strapi.log.info('[seed] about media already attached — skip (SEED_ABOUT_MEDIA=force to redo)');
    return;
  }

  const cache = new Map<string, number>();
  const up = (file: string) => uploadAsset(strapi, file, cache);

  const imageLeft = await up('69de034d2b999d08020122a8_About-banner-image-1.webp');
  const imageRight = await up('69de034df524e64377c11ef0_About-banner-image-2.webp');
  const iconProducts = await up('69ddf94d95965045bb0fc990_About-impact-1.svg');
  const iconSuppliers = await up('69ddf94d8d5213dd54818a29_About-impact-2.svg');
  const iconTeam = await up('69ddf94dc789083b038696dd_About-impact-3.svg');
  const iconExport = await up('69ddf94db43a86373f5c123d_About-impact-4.svg');
  const missionImage = await up('69dde6895fa6eeba0387001c_About-mission-1.webp');
  const imageQuality = await up('69dde3461d9a18acd39e24e3_About-getting-insights-1.webp');
  const imageIntegrity = await up('69dde34638ee947ca327791c_About-getting-insights-2.webp');
  const imageInnovation = await up('69dde346eba96560fd099fff_About-getting-insights-3.webp');
  const imageMain = await up('69dde34678097df7eb66803e_About-getting-insights-4.webp');

  const logos = (
    await Promise.all(
      [
        '69cc10309cc9dcae2400e65e_Trusted-1.svg',
        '69cc1034a6f6fb052c0af69d_Trusted-2.svg',
        '69cc1038073169af7046d249_Trusted-3.svg',
        '69cc10470af9c370da24e0c1_Trusted-4.svg',
        '69cc1064587e376282d8d1c9_Trusted-4 (2).svg',
        '69cc10506fff3a381f530b2a_Trusted-5.svg',
        '69cc107b44a8e246c0134136_Trusted-6.svg',
        '69cc10c94e2744d057ef0501_Trusted-6 (1).svg',
        '69cc108b819d764fddbc63b8_Trusted-7 (1).svg',
        '69cc1096ca0c787bd1fc531b_Trusted-8.svg',
      ].map((f) => up(f)),
    )
  ).filter(Boolean) as number[];

  const a = about as any;

  const chooseItems = await withMedia(
    strapi,
    textItems(a.choose?.items),
    {
      quality: '69de0e985773acc7b716baf1_About-image-aicsart-1.webp',
      innovation: '69de0e98064c6eb5b49d72bc_About-image-aicsart-2.webp',
      global: '69de0e98b39da8b6ab99a1eb_About-image-aicsart-3.webp',
    },
    'image',
    cache,
  );

  const growItems = await withMedia(
    strapi,
    textItems(a.grow?.items),
    {
      organic: '69de151acf3a0ad526961d0d_About-grow-imaig-1.webp',
      drip: '69de151a94501081a4db685e_About-grow-imaig-2.webp',
      chemical: '69de151adb3b9364e46861eb_About-grow-imaig-3.webp',
      micro: '69de1519b6d6751379a69753_About-grow-imaig-4.webp',
    },
    'image',
    cache,
  );

  const qualityItems = await withMedia(
    strapi,
    textItems(a.quality?.items),
    {
      organic: '69de36b9887076223f53c70e_About-quality-image-1.webp',
      chemical: '69de36b9bff662bd0d386aa0_About-quality-image-2.webp',
      drip: '69de36b90ae64da4c70ed751_About-quality-image-3.webp',
      micro: '69de36b981e3f63001f29de3_About-quality-image-4.webp',
      orgamineral: '69de36b992d8cb3921e10a72_About-quality-image-5.webp',
    },
    'image',
    cache,
  );

  const members = await withMedia(
    strapi,
    textItems(a.team?.members),
    {
      mahir: '69d8d5ca9016eaefef00af65_Farmers-image-meet-1.webp',
      betul: '69d8d5cbde20939cf2fa156a_Farmers-image-meet-3.webp',
      wasim: '69d8d5cbb2864cfe815f2214_Farmers-image-meet-2.webp',
    },
    'photo',
    cache,
  );

  const data = {
    hero: {
      eyebrow: a.hero?.eyebrow,
      title: a.hero?.title,
      cta: a.hero?.cta,
      cardTitle: a.hero?.cardTitle,
      cardText: a.hero?.cardText,
      ...(imageLeft ? { imageLeft } : {}),
      ...(imageRight ? { imageRight } : {}),
    },
    impact: {
      eyebrow: a.impact?.eyebrow,
      title: a.impact?.title,
      productsLabel: a.impact?.productsLabel,
      suppliersLabel: a.impact?.suppliersLabel,
      teamLabel: a.impact?.teamLabel,
      exportLabel: a.impact?.exportLabel,
      ...(iconProducts ? { iconProducts } : {}),
      ...(iconSuppliers ? { iconSuppliers } : {}),
      ...(iconTeam ? { iconTeam } : {}),
      ...(iconExport ? { iconExport } : {}),
    },
    mission: {
      eyebrow: a.mission?.eyebrow,
      title: a.mission?.title,
      text: a.mission?.text,
      cta: a.mission?.cta,
      qualityTitle: a.mission?.qualityTitle,
      qualityDesc: a.mission?.qualityDesc,
      integrityTitle: a.mission?.integrityTitle,
      integrityDesc: a.mission?.integrityDesc,
      ...(missionImage ? { image: missionImage } : {}),
    },
    trustedText: a.trustedText,
    ...(logos.length ? { trustedLogos: logos } : {}),
    choose: {
      title: a.choose?.title,
      items: chooseItems,
    },
    grow: {
      eyebrow: a.grow?.eyebrow,
      title: a.grow?.title,
      text: a.grow?.text,
      items: growItems,
    },
    quality: {
      eyebrow: a.quality?.eyebrow,
      title: a.quality?.title,
      items: qualityItems,
    },
    insights: {
      eyebrow: a.insights?.eyebrow,
      title: a.insights?.title,
      text: a.insights?.text,
      qualityLabel: a.insights?.qualityLabel,
      integrityLabel: a.insights?.integrityLabel,
      innovationLabel: a.insights?.innovationLabel,
      ...(imageQuality ? { imageQuality } : {}),
      ...(imageIntegrity ? { imageIntegrity } : {}),
      ...(imageInnovation ? { imageInnovation } : {}),
      ...(imageMain ? { imageMain } : {}),
    },
    team: {
      eyebrow: a.team?.eyebrow,
      title: a.team?.title,
      members,
    },
  };

  for (const code of ['en', 'tr', 'ar', 'ru'] as const) {
    await strapi.documents('api::about.about').update({
      documentId: about.documentId,
      locale: code,
      status: 'published',
      data: data as any,
    });
  }

  strapi.log.info(`[seed] about media attached (${cache.size} files in Media Library)`);
}
