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
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webm') return 'video/webm';
  return 'application/octet-stream';
}

function findAsset(pattern: RegExp) {
  const root = assetsRoot();
  if (!fs.existsSync(root)) return null;
  return (
    fs
      .readdirSync(root)
      .filter((f) => pattern.test(f) && !/-p-\d+/.test(f))
      .sort((a, b) => a.length - b.length)[0] || null
  );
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
    strapi.log.warn(`[seed:home-media] missing ${filename}`);
    return null;
  }

  const stats = fs.statSync(absolutePath);
  try {
    const uploaded = await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name: filename,
          alternativeText: filename,
          caption: `Home / ${filename}`,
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
    strapi.log.warn(`[seed:home-media] upload failed ${filename}: ${err}`);
    return null;
  }
}

type TextItem = { title?: string; description?: string; slug?: string };

function textItems(items: any[] | undefined): TextItem[] {
  return (items || []).map((item) => ({
    title: item.title,
    description: item.description,
    slug: item.slug,
  }));
}

async function withMedia(
  strapi: Core.Strapi,
  items: TextItem[],
  fileMap: Record<string, string>,
  field: 'icon' | 'image',
  cache: Map<string, number>,
) {
  const out = [];
  for (const item of items) {
    const file = item.slug ? fileMap[item.slug] : undefined;
    const mediaId = file ? await uploadAsset(strapi, file, cache) : null;
    out.push({
      ...item,
      ...(mediaId ? { [field]: mediaId } : {}),
    });
  }
  return out;
}

/**
 * Upload Home media into Media Library and attach to Home single type.
 * Skip if hero.video already set unless SEED_HOME_MEDIA=force.
 */
export async function seedHomeMedia(strapi: Core.Strapi) {
  if (process.env.SEED_HOME_MEDIA === 'skip') {
    strapi.log.info('[seed] SEED_HOME_MEDIA=skip');
    return;
  }

  // Assets folder is only needed to upload new files. Existing Media Library
  // entries (e.g. already on R2 after a DB restore) can still be linked by name.
  if (!fs.existsSync(assetsRoot())) {
    strapi.log.warn(
      '[seed:home-media] assets folder missing — will only link existing Media Library files',
    );
  }

  const home = await strapi.documents('api::home.home').findFirst({
    locale: 'en',
    populate: {
      hero: { populate: ['video'] },
      offerings: { populate: ['items'] },
      methods: { populate: ['items'] },
      about: true,
      trusted: true,
      products: { populate: ['items'] },
      choose: { populate: ['items'] },
      focus: { populate: ['items'] },
      process: { populate: ['items'] },
      impact: true,
      cta: true,
    } as any,
  });

  if (!home?.documentId) {
    strapi.log.warn('[seed:home-media] home missing — skip');
    return;
  }

  const force = process.env.SEED_HOME_MEDIA === 'force';
  if (!force && (home as any).hero?.video) {
    strapi.log.info('[seed] home media already attached — skip (SEED_HOME_MEDIA=force to redo)');
    return;
  }

  const cache = new Map<string, number>();
  const up = (file: string | null) => (file ? uploadAsset(strapi, file, cache) : Promise.resolve(null));

  const video = await up('69d4f1d47d770a31c4ca3826_168401-839220651_medium_mp4.mp4');
  const videoWebm = await up('69d4f1d47d770a31c4ca3826_168401-839220651_medium_webm.webm');
  const videoPoster = await up(
    '69d4f1d47d770a31c4ca3826_168401-839220651_medium_poster.0000000.jpg',
  );
  const avatars = (
    await Promise.all([
      up('69cb664245818e3bc31c69da_Autor-1.webp'),
      up('69cb6651d30ca58ab34326d9_Autor-2.webp'),
      up('69cb66429f69e2ae673fb90b_Autor-3.webp'),
    ])
  ).filter(Boolean) as number[];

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

  const aboutPrimary = await up('69cbb3f27d3b241357e0cac5_About-image-a1.webp');
  const aboutSecondary = await up('69cbb3f25d6a355af5df7614_About-image-a2.webp');
  const chooseImage = await up(findAsset(/Choose-image/i));
  const focusImage = await up(findAsset(/Focus-image/i));
  const impactImage = await up('69cb913a45565f6f9876b4f1_Improving-image-main.webp');
  const iconYield = await up('69cb92b358f42df66dcce642_Improving-icon-1.svg');
  const iconSupport = await up('69cb92b3aee9b8e2e58528b3_Improving-icon-2.svg');
  const ctaBg = await up('69dcb1e13b7796e93cb90166_CTA-image.webp');
  const ctaOverlay = await up('69e5d07870644466e9f3872c_Rectangle-1.webp');

  const h = home as any;
  const trustedText = h.trusted?.text || h.trustedText || '';

  const offeringsItems = await withMedia(
    strapi,
    textItems(h.offerings?.items),
    {
      drip: '69cb540467875138331f0a0d_Offerings-icon-1.svg',
      chemical: '69cb54047cf4e0a319d6ec2a_Offerings-icon-2.svg',
      organic: '69cb54046b59c32110fa211a_Offerings-icon-3.svg',
      orgamineral: '69cb5404bfc62b4bd323af17_Offerings-icon-4.svg',
      micro: '69cb54048000bba55925c8b5_Offerings-icon-5.svg',
    },
    'icon',
    cache,
  );

  const methodsItems = await withMedia(
    strapi,
    textItems(h.methods?.items),
    {
      organic: '69cbc33e15f70683a8578ebd_Farming-image-1.webp',
      chemical: '69cbc33eeba12c6dabc1b84d_Farming-image-2.webp',
      drip: '69cbc33eff6d80c40e8bdbd5_Farming-image-3.webp',
      micro: '69cbc33eeba12c6dabc1b84d_Farming-image-2.webp',
      orgamineral: '69cbc33e15f70683a8578ebd_Farming-image-1.webp',
    },
    'image',
    cache,
  );

  const processItems = await withMedia(
    strapi,
    textItems(h.process?.items),
    {
      soil: '69cc9e88873508134610e2aa_Process-icon-1.svg',
      nutrient: '69cc9e885f9f525f55e62029_Process-icon-2.svg',
      yields: '69cc9e874e4a2a002a8deebc_Process-icon-6.svg',
      balanced: '69cc9e8757e933df6e2ef531_Process-icon-5.svg',
      drip: '69cc9e87369ca382c7adc363_Process-icon-3.svg',
      micro: '69cc9e8701c8d7bb510126dd_Process-icon-4.svg',
    },
    'icon',
    cache,
  );

  const focusItems = await withMedia(
    strapi,
    textItems(h.focus?.items),
    {
      eco: '69ccafbcc8c125f01d7961a3_Focus-image.webp',
      balanced: '69e877866466fbd0717e8198_Home-card-image2.webp',
      quality: '69e87786129cfe31ddd732f8_Home-card-image3.webp',
    },
    'image',
    cache,
  );

  const productItems = await withMedia(
    strapi,
    textItems(h.products?.items),
    {
      drip: '69cbe00640d756d80d54da11_Products-image-1.webp',
      organic: '69cbe004dda34ef656574b68_Products-2.webp',
      chemical: '69cbe000148a72108f964a98_Products-3.webp',
      micro: '69cbdffdb7408bb5ec282367_Products-4.webp',
    },
    'image',
    cache,
  );

  const data = {
    hero: {
      title: h.hero?.title,
      exploreButton: h.hero?.exploreButton,
      scrollHint: h.hero?.scrollHint,
      customersLabel: h.hero?.customersLabel,
      farmersLabel: h.hero?.farmersLabel,
      joinButton: h.hero?.joinButton,
      ...(video ? { video } : {}),
      ...(videoWebm ? { videoWebm } : {}),
      ...(videoPoster ? { videoPoster } : {}),
      ...(avatars.length ? { avatars } : {}),
    },
    trusted: {
      text: trustedText,
      ...(logos.length ? { logos } : {}),
    },
    trustedText,
    about: {
      productsLabel: h.about?.productsLabel,
      soilLabel: h.about?.soilLabel,
      title: h.about?.title,
      paragraph1: h.about?.paragraph1,
      paragraph2: h.about?.paragraph2,
      viewMoreButton: h.about?.viewMoreButton,
      harvestLabel: h.about?.harvestLabel,
      yearsLabel: h.about?.yearsLabel,
      sectionLabel: h.about?.sectionLabel,
      ...(aboutPrimary ? { imagePrimary: aboutPrimary } : {}),
      ...(aboutSecondary ? { imageSecondary: aboutSecondary } : {}),
    },
    offerings: {
      eyebrow: h.offerings?.eyebrow,
      title: h.offerings?.title,
      items: offeringsItems,
    },
    methods: {
      eyebrow: h.methods?.eyebrow,
      title: h.methods?.title,
      viewButton: h.methods?.viewButton,
      items: methodsItems,
    },
    products: {
      eyebrow: h.products?.eyebrow,
      title: h.products?.title,
      items: productItems,
    },
    choose: {
      eyebrow: h.choose?.eyebrow,
      title: h.choose?.title,
      items: textItems(h.choose?.items),
      ...(chooseImage ? { image: chooseImage } : {}),
    },
    focus: {
      word1: h.focus?.word1,
      word2: h.focus?.word2,
      word3: h.focus?.word3,
      word4: h.focus?.word4,
      items: focusItems,
      ...(focusImage ? { image: focusImage } : {}),
    },
    process: {
      title: h.process?.title,
      subtitle: h.process?.subtitle,
      viewButton: h.process?.viewButton,
      items: processItems,
    },
    impact: {
      title: h.impact?.title,
      text: h.impact?.text,
      yieldLabel: h.impact?.yieldLabel,
      supportLabel: h.impact?.supportLabel,
      ...(impactImage ? { image: impactImage } : {}),
      ...(iconYield ? { iconYield } : {}),
      ...(iconSupport ? { iconSupport } : {}),
    },
    cta: {
      title: h.cta?.title,
      buttonLabel: h.cta?.buttonLabel,
      ...(ctaBg ? { backgroundImage: ctaBg } : {}),
      ...(ctaOverlay ? { overlayImage: ctaOverlay } : {}),
    },
  };

  for (const code of ['en', 'tr', 'ar', 'ru'] as const) {
    await strapi.documents('api::home.home').update({
      documentId: home.documentId,
      locale: code,
      status: 'published',
      data: data as any,
    });
  }

  strapi.log.info(`[seed] home media attached (${cache.size} files in Media Library)`);
}
