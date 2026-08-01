import type { Core } from '@strapi/strapi';
import fs from 'fs';
import path from 'path';

function mimeFromExt(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

type LocaleCode = 'en' | 'tr' | 'ar' | 'ru';

const GROUPS: {
  slug: string;
  sortOrder: number;
  icon: string;
  names: Record<LocaleCode, string>;
  desc: Record<LocaleCode, string>;
}[] = [
  {
    slug: 'drip-fertilizers',
    sortOrder: 1,
    icon: '/assets/69cb540467875138331f0a0d_Offerings-icon-1.svg',
    names: {
      en: 'Drip fertilizers',
      tr: 'Damla gübreleri',
      ar: 'أسمدة التنقيط',
      ru: 'Капельные удобрения',
    },
    desc: {
      en: 'Water-soluble NPK formulas for precise fertigation',
      tr: 'Hassas fertigasyon için suda çözünür NPK formülleri',
      ar: 'تركيبات NPK قابلة للذوبان للري التسميدي الدقيق',
      ru: 'Водорастворимые NPK-формулы для точной фертигации',
    },
  },
  {
    slug: 'chemical-fertilizers',
    sortOrder: 2,
    icon: '/assets/69cb54047cf4e0a319d6ec2a_Offerings-icon-2.svg',
    names: {
      en: 'Chemical fertilizers',
      tr: 'Kimyasal gübreler',
      ar: 'الأسمدة الكيميائية',
      ru: 'Химические удобрения',
    },
    desc: {
      en: 'Specialty plant nutrients for productive growth',
      tr: 'Verimli büyüme için özel bitki besinleri',
      ar: 'مغذيات نباتية متخصصة لنمو إنتاجي',
      ru: 'Специализированные питательные составы для продуктивного роста',
    },
  },
  {
    slug: 'organic-fertilizers',
    sortOrder: 3,
    icon: '/assets/69cb54046b59c32110fa211a_Offerings-icon-3.svg',
    names: {
      en: 'Organic fertilizers',
      tr: 'Organik gübreler',
      ar: 'الأسمدة العضوية',
      ru: 'Органические удобрения',
    },
    desc: {
      en: 'Natural solutions that enrich soil',
      tr: 'Toprağı zenginleştiren doğal çözümler',
      ar: 'حلول طبيعية تثري التربة',
      ru: 'Натуральные решения, обогащающие почву',
    },
  },
  {
    slug: 'orgamineral-fertilizers',
    sortOrder: 4,
    icon: '/assets/69cb5404bfc62b4bd323af17_Offerings-icon-4.svg',
    names: {
      en: 'Orgamineral fertilizers',
      tr: 'Organomineral gübreler',
      ar: 'الأسمدة العضوية المعدنية',
      ru: 'Органоминеральные удобрения',
    },
    desc: {
      en: 'Combined organic and mineral nutrition',
      tr: 'Organik ve mineral beslenmenin birleşimi',
      ar: 'تغذية عضوية ومعدنية مجمعة',
      ru: 'Сочетание органического и минерального питания',
    },
  },
  {
    slug: 'microelements-fertilizers',
    sortOrder: 5,
    icon: '/assets/69cb54048000bba55925c8b5_Offerings-icon-5.svg',
    names: {
      en: 'Microelement fertilizers',
      tr: 'Mikroelement gübreler',
      ar: 'أسمدة العناصر الدقيقة',
      ru: 'Микроэлементные удобрения',
    },
    desc: {
      en: 'Essential micronutrients for crop quality',
      tr: 'Ürün kalitesi için temel mikro besinler',
      ar: 'مغذيات دقيقة أساسية لجودة المحصول',
      ru: 'Незаменимые микроэлементы для качества урожая',
    },
  },
  {
    slug: 'straight-fertilizers',
    sortOrder: 6,
    icon: '/assets/69cb540467875138331f0a0d_Offerings-icon-1.svg',
    names: {
      en: 'Straight fertilizers',
      tr: 'Düz gübreler',
      ar: 'الأسمدة البسيطة',
      ru: 'Простые удобрения',
    },
    desc: {
      en: 'Single-nutrient fertilizer solutions',
      tr: 'Tek besinli gübre çözümleri',
      ar: 'حلول أسمدة بمغذٍ واحد',
      ru: 'Удобрения с одним питательным элементом',
    },
  },
  {
    slug: 'nitrogen-fertilizers',
    sortOrder: 7,
    icon: '/assets/69cb54047cf4e0a319d6ec2a_Offerings-icon-2.svg',
    names: {
      en: 'Nitrogen fertilizers',
      tr: 'Azot gübreleri',
      ar: 'أسمدة النيتروجين',
      ru: 'Азотные удобрения',
    },
    desc: {
      en: 'Nitrogen-focused plant nutrition',
      tr: 'Azot odaklı bitki beslenmesi',
      ar: 'تغذية نباتية تركز على النيتروجين',
      ru: 'Питание растений с акцентом на азот',
    },
  },
];

type ManifestProduct = {
  slug: string;
  name: string;
  group: string;
  url: string;
  folder: string;
  imageCount: number;
  locales: string[];
};

type MetaImage = {
  file: string;
  sourceUrl?: string;
  alt?: string;
};

type ParsedLocale = {
  name?: string;
  formulaLabel?: string;
  description?: string;
  excerpt?: string;
  body?: string;
  chemicalComposition?: string;
  packSizes: { label: string }[];
  dosageRows: { plants: string; dosage: string; application: string }[];
};

function productsRoot() {
  return path.resolve(process.cwd(), '..', 'agrofil_products');
}

function loadManifest(): ManifestProduct[] {
  const file = path.join(productsRoot(), 'manifest.json');
  if (!fs.existsSync(file)) return [];
  const data = JSON.parse(fs.readFileSync(file, 'utf8')) as { products?: ManifestProduct[] };
  return data.products || [];
}

function sectionBody(md: string, locale: LocaleCode): string | null {
  const re =
    locale === 'en'
      ? /## English[^\n]*\n([\s\S]*?)(?=\n## |$)/
      : locale === 'tr'
        ? /## Türkçe[^\n]*\n([\s\S]*?)(?=\n## |$)/
        : locale === 'ar'
          ? /## (?:العربية|Arabic)[^\n]*\n([\s\S]*?)(?=\n## |$)/
          : /## (?:Русский|Russian)[^\n]*\n([\s\S]*?)(?=\n## |$)/;
  const m = md.match(re);
  return m?.[1] ?? null;
}

function parseLocaleContent(md: string, locale: LocaleCode, fallbackName: string): ParsedLocale | null {
  const raw = sectionBody(md, locale);
  if (!raw) return null;
  if (/Status:\s*not available/i.test(raw)) return null;

  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !/^- \*\*/.test(l))
    .filter((l) => !/^This post is also/i.test(l))
    .filter((l) => !/previous slide|next slide/i.test(l));

  const packSizes: { label: string }[] = [];
  const dosageRows: { plants: string; dosage: string; application: string }[] = [];
  const descParts: string[] = [];
  const bodyLines: string[] = [];
  let chemicalComposition = '';
  let mode: 'desc' | 'packs' | 'chem' | 'dosage' = 'desc';
  let plants = '';
  let dosage = '';
  let step = 0;

  for (const line of lines) {
    bodyLines.push(line);

    if (/^Chemichal Composition|^Chemical Composition/i.test(line)) {
      mode = 'chem';
      continue;
    }
    if (/^(PLANT|DOSAGE|APPL[Iİ]CAT[Iİ]ON)$/i.test(line)) {
      mode = 'dosage';
      step = 0;
      continue;
    }
    if (/^\d+(\.\d+)?\s*(Kg|kg|LT|Lt|lt|L|ml|g|tl)\b/i.test(line)) {
      mode = 'packs';
      packSizes.push({ label: line });
      continue;
    }
    if (mode === 'packs' && /^\d/.test(line)) {
      packSizes.push({ label: line });
      continue;
    }
    if (mode === 'chem') {
      if (/^(PLANT|DOSAGE|APPL)/i.test(line)) {
        mode = 'dosage';
        step = 0;
        continue;
      }
      if (line !== '—–' && line !== '—-' && line !== '---') {
        chemicalComposition = chemicalComposition ? `${chemicalComposition}\n${line}` : line;
      }
      continue;
    }
    if (mode === 'dosage') {
      if (line === '—–' || line === '—-' || line === '---') {
        step = 0;
        continue;
      }
      if (step === 0) {
        plants = line;
        step = 1;
      } else if (step === 1) {
        dosage = line;
        step = 2;
      } else {
        dosageRows.push({ plants, dosage, application: line });
        step = 0;
        plants = '';
        dosage = '';
      }
      continue;
    }
    if (mode === 'desc') {
      descParts.push(line);
    }
  }

  const nameLine = descParts[0] || fallbackName;
  const formulaLine = descParts[1] || '';
  const hasFormula =
    formulaLine.length > 0 &&
    formulaLine.length <= 120 &&
    (/^\(/.test(formulaLine) || /^\d+\s*-\s*\d+/.test(formulaLine) || /\+\s*TE\b/i.test(formulaLine));
  const description = descParts.slice(hasFormula ? 2 : 1).join(' ').replace(/\s+/g, ' ').trim();
  const excerpt = description.slice(0, 220).trim();

  return {
    name: nameLine.slice(0, 255),
    formulaLabel: hasFormula ? formulaLine.replace(/^\(|\)$/g, '').slice(0, 255) : undefined,
    description: description || undefined,
    excerpt: excerpt || undefined,
    body: bodyLines.join('\n'),
    chemicalComposition: chemicalComposition || undefined,
    packSizes,
    dosageRows,
  };
}

async function uploadLocalImage(
  strapi: Core.Strapi,
  absolutePath: string,
  alt: string,
  cache: Map<string, number>,
): Promise<number | null> {
  if (cache.has(absolutePath)) return cache.get(absolutePath)!;
  if (!fs.existsSync(absolutePath)) return null;

  const stats = fs.statSync(absolutePath);
  const filename = path.basename(absolutePath);
  const mime = mimeFromExt(filename);

  try {
    const uploaded = await strapi.plugin('upload').service('upload').upload({
      data: {
        fileInfo: {
          name: filename,
          alternativeText: alt || filename,
          caption: alt || filename,
        },
      },
      files: {
        filepath: absolutePath,
        originalFilename: filename,
        mimetype: String(mime),
        size: stats.size,
      },
    });

    const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    const id = file?.id as number | undefined;
    if (id) cache.set(absolutePath, id);
    return id ?? null;
  } catch (err) {
    strapi.log.warn(`[seed] upload failed ${filename}: ${err}`);
    return null;
  }
}

async function wipeCatalog(strapi: Core.Strapi) {
  // Hard-delete via query layer so draft + published + all locales go away.
  await strapi.db.query('api::product.product').deleteMany({ where: {} });
  await strapi.db.query('api::product-group.product-group').deleteMany({ where: {} });
  strapi.log.info('[seed] wiped all products and product groups');
}

async function upsertGroup(
  strapi: Core.Strapi,
  g: (typeof GROUPS)[number],
  previewText: string,
  existingId?: string,
) {
  const dataEn = {
    name: g.names.en,
    slug: g.slug,
    description: g.desc.en,
    previewText,
    icon: g.icon,
    sortOrder: g.sortOrder,
  };

  let documentId = existingId;
  if (!documentId) {
    const found = await strapi.documents('api::product-group.product-group').findMany({
      locale: 'en',
      filters: { slug: g.slug },
      limit: 1,
    });
    documentId = found[0]?.documentId;
  }

  if (documentId) {
    await strapi.documents('api::product-group.product-group').update({
      documentId,
      locale: 'en',
      status: 'published',
      data: dataEn as any,
    });
  } else {
    const created = await strapi.documents('api::product-group.product-group').create({
      locale: 'en',
      status: 'published',
      data: dataEn as any,
    });
    documentId = created.documentId;
  }

  for (const code of ['tr', 'ar', 'ru'] as const) {
    await strapi.documents('api::product-group.product-group').update({
      documentId,
      locale: code,
      status: 'published',
      data: {
        name: g.names[code],
        slug: g.slug,
        description: g.desc[code],
        previewText,
        icon: g.icon,
        sortOrder: g.sortOrder,
      } as any,
    });
  }

  return documentId!;
}

/**
 * Import catalog from ../agrofil_products.
 * - SEED_PRODUCTS=skip  → do nothing
 * - SEED_PRODUCTS=force → wipe then full import (default when product count mismatches)
 * - otherwise upsert by slug
 */
export async function seedProductCatalog(strapi: Core.Strapi) {
  const mode = (process.env.SEED_PRODUCTS || '').toLowerCase();
  if (mode === 'skip') {
    strapi.log.info('[seed] SEED_PRODUCTS=skip — catalog unchanged');
    return;
  }

  const root = productsRoot();
  const manifest = loadManifest();
  if (!manifest.length) {
    strapi.log.warn(`[seed] agrofil_products not found at ${root} — skip catalog`);
    return;
  }

  const existingProducts = await strapi.documents('api::product.product').findMany({
    locale: 'en',
    limit: 500,
  });
  // Only wipe when explicitly requested. Otherwise upsert by slug (safe on reload).
  const force = mode === 'force';

  if (force) {
    strapi.log.info('[seed] SEED_PRODUCTS=force — wiping then importing agrofil_products');
    await wipeCatalog(strapi);
  } else if (existingProducts.length >= Math.floor(manifest.length * 0.9)) {
    strapi.log.info(
      `[seed] product catalog ok (${existingProducts.length}/${manifest.length}) — upserting deltas only`,
    );
  } else {
    strapi.log.info(
      `[seed] product catalog incomplete (${existingProducts.length}/${manifest.length}) — upserting from agrofil_products`,
    );
  }

  const byGroup = new Map<string, ManifestProduct[]>();
  for (const p of manifest) {
    const list = byGroup.get(p.group) || [];
    list.push(p);
    byGroup.set(p.group, list);
  }

  const groupIds: Record<string, string> = {};
  for (const g of GROUPS) {
    const products = byGroup.get(g.slug) || [];
    const previewText = products
      .slice(0, 5)
      .map((p) => p.name)
      .join(', ');
    groupIds[g.slug] = await upsertGroup(strapi, g, previewText || g.names.en);
    strapi.log.info(`[seed] product-group ${g.slug}`);
  }

  const uploadCache = new Map<string, number>();
  let productCount = 0;
  let imageCount = 0;

  for (const g of GROUPS) {
    const products = byGroup.get(g.slug) || [];
    let order = 0;

    for (const item of products) {
      try {
        const folder = path.join(root, item.folder);
        const contentPath = path.join(folder, 'content.md');
        const metaPath = path.join(folder, 'meta.json');
        const md = fs.existsSync(contentPath) ? fs.readFileSync(contentPath, 'utf8') : '';
        const meta = fs.existsSync(metaPath)
          ? (JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
              images?: MetaImage[];
              url?: string;
            })
          : { images: [], url: item.url };

        const en = (md && parseLocaleContent(md, 'en', item.name)) || {
          name: item.name,
          packSizes: [],
          dosageRows: [],
          body: item.name,
          excerpt: item.name,
        };

        const galleryIds: number[] = [];
        for (const img of meta.images || []) {
          const abs = path.join(folder, img.file);
          const id = await uploadLocalImage(strapi, abs, img.alt || item.name, uploadCache);
          if (id) {
            galleryIds.push(id);
            imageCount++;
          }
        }
        const coverId = galleryIds[0];

        const enData: Record<string, unknown> = {
          name: en.name || item.name,
          slug: item.slug,
          formulaLabel: en.formulaLabel,
          excerpt: en.excerpt,
          description: en.description,
          body: en.body,
          chemicalComposition: en.chemicalComposition,
          packSizes: en.packSizes.length ? en.packSizes : undefined,
          dosageRows: en.dosageRows.length ? en.dosageRows : undefined,
          sourceUrl: meta.url || item.url,
          sortOrder: order++,
          group: { connect: [groupIds[g.slug]] },
        };
        if (coverId) enData.cover = coverId;
        if (galleryIds.length) enData.gallery = galleryIds;

        const found = await strapi.documents('api::product.product').findMany({
          locale: 'en',
          filters: { slug: item.slug },
          limit: 1,
        });

        let documentId = found[0]?.documentId;
        if (documentId) {
          await strapi.documents('api::product.product').update({
            documentId,
            locale: 'en',
            status: 'published',
            data: enData as any,
          });
        } else {
          const created = await strapi.documents('api::product.product').create({
            locale: 'en',
            status: 'published',
            data: enData as any,
          });
          documentId = created.documentId;
        }

        for (const code of ['tr', 'ar', 'ru'] as const) {
          const loc = md ? parseLocaleContent(md, code, item.name) : null;
          // RU product MD may be missing — fall back to English so locale pages still resolve
          const payload = loc || (code === 'ru' ? en : null);
          if (!payload) continue;
          await strapi.documents('api::product.product').update({
            documentId,
            locale: code,
            status: 'published',
            data: {
              name: payload.name || item.name,
              slug: item.slug,
              formulaLabel: payload.formulaLabel,
              excerpt: payload.excerpt,
              description: payload.description,
              body: payload.body,
              chemicalComposition: payload.chemicalComposition,
              packSizes: payload.packSizes || [],
              dosageRows: payload.dosageRows || [],
              sourceUrl: meta.url || item.url,
              sortOrder: order - 1,
              group: { connect: [groupIds[g.slug]] },
              ...(coverId ? { cover: coverId } : {}),
              ...(galleryIds.length ? { gallery: galleryIds } : {}),
            } as any,
          });
        }

        productCount++;
      } catch (err) {
        strapi.log.warn(`[seed] skip product "${item.slug}": ${err}`);
      }
    }
  }

  strapi.log.info(`[seed] imported ${productCount} products (${imageCount} images uploaded)`);
}
