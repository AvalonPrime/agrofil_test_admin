import type { Core } from '@strapi/strapi';
import { ensurePublicPermissions } from './bootstrap/permissions';
import { seedLocalizedSingleType } from './bootstrap/seedSingleType';
import { seedProductCatalog } from './bootstrap/seedProductCatalog';
import { seedHomeMedia } from './bootstrap/seedHomeMedia';
import { seedAboutMedia } from './bootstrap/seedAboutMedia';
import { seedContactMedia } from './bootstrap/seedContactMedia';
import { seedGlobalLogo } from './bootstrap/seedGlobalLogo';
import { configureAllContentLabels } from './bootstrap/configureAllLabels';
import fs from 'fs';
import path from 'path';

type HomeSeed = Record<string, unknown> & { locale: string };

const LOCALES = [
  { code: 'en', name: 'English (en)' },
  { code: 'tr', name: 'Turkish (tr)' },
  { code: 'ar', name: 'Arabic (ar)' },
  { code: 'ru', name: 'Russian (ru)' },
] as const;

const CONTENT_LOCALES = ['en', 'tr', 'ar', 'ru'] as const;
const SECONDARY_LOCALES = ['tr', 'ar', 'ru'] as const;

async function ensureLocales(strapi: Core.Strapi) {
  const existing = await strapi.db.query('plugin::i18n.locale').findMany();
  const codes = new Set(existing.map((item: { code: string }) => item.code));

  for (const locale of LOCALES) {
    if (codes.has(locale.code)) {
      continue;
    }
    await strapi.db.query('plugin::i18n.locale').create({
      data: {
        code: locale.code,
        name: locale.name,
      },
    });
    strapi.log.info(`[seed] locale created: ${locale.code}`);
  }
}

function loadHomeSeed(locale: string): HomeSeed {
  const file = path.join(process.cwd(), 'src', 'seeds', `home.${locale}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8')) as HomeSeed;
}

function toHomeData(seed: HomeSeed) {
  const { locale: _locale, trustedText, trusted, ...data } = seed as HomeSeed & {
    trustedText?: string;
    trusted?: { text?: string };
  };
  const text = trusted?.text || trustedText;
  return {
    ...data,
    trustedText: text,
    trusted: text ? { text } : trusted,
  } as any;
}

async function seedHome(strapi: Core.Strapi) {
  const en = await strapi.documents('api::home.home').findFirst({
    locale: 'en',
    populate: ['hero', 'offerings', 'cta'],
  });

  const enHasHero = Boolean((en as { hero?: unknown } | null)?.hero);
  const keepId = enHasHero ? en!.documentId : null;

  try {
    const rows = await strapi.db.connection('homes').select('document_id').distinct();
    for (const row of rows) {
      const docId = row.document_id as string;
      if (keepId && docId === keepId) continue;
      try {
        await strapi.documents('api::home.home').delete({ documentId: docId });
        strapi.log.info(`[seed] removed orphan home document ${docId}`);
      } catch {
        strapi.log.warn(`[seed] could not delete ${docId}`);
      }
    }
  } catch {
    /* ignore */
  }

  if (enHasHero && keepId) {
    // Always create any missing secondary locales (e.g. newly added ru)
    for (const code of SECONDARY_LOCALES) {
      const existing = await strapi.documents('api::home.home').findFirst({
        locale: code,
        populate: ['hero'],
      });
      if ((existing as { locale?: string; hero?: unknown } | null)?.locale === code && (existing as { hero?: unknown })?.hero) {
        continue;
      }
      const seed = loadHomeSeed(code);
      await strapi.documents('api::home.home').update({
        documentId: keepId,
        locale: code,
        data: toHomeData(seed),
        status: 'published',
      });
      strapi.log.info(`[seed] home locale created (${code})`);
    }

    if (process.env.SEED_HOME_TEXT !== 'force') {
      strapi.log.info(
        '[seed] home exists — skip text upsert (set SEED_HOME_TEXT=force to refresh copy)',
      );
      return;
    }
    for (const code of CONTENT_LOCALES) {
      const seed = loadHomeSeed(code);
      await strapi.documents('api::home.home').update({
        documentId: keepId,
        locale: code,
        data: toHomeData(seed),
        status: 'published',
      });
      strapi.log.info(`[seed] home locale upserted (${code})`);
    }
    return;
  }

  const enSeed = loadHomeSeed('en');
  const created = await strapi.documents('api::home.home').create({
    data: toHomeData(enSeed),
    locale: 'en',
    status: 'published',
  });
  strapi.log.info('[seed] home created (en)');

  for (const code of SECONDARY_LOCALES) {
    const seed = loadHomeSeed(code);
    await strapi.documents('api::home.home').update({
      documentId: created.documentId,
      locale: code,
      data: toHomeData(seed),
      status: 'published',
    });
    strapi.log.info(`[seed] home locale created (${code})`);
  }
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    try {
      await ensureLocales(strapi);
      await ensurePublicPermissions(strapi, [
        'api::home.home.find',
        'api::global.global.find',
        'api::about.about.find',
        'api::contact.contact.find',
        'api::product-group.product-group.find',
        'api::product-group.product-group.findOne',
        'api::product.product.find',
        'api::product.product.findOne',
      ]);
      await seedHome(strapi);
      await seedHomeMedia(strapi);
      await seedLocalizedSingleType(
        strapi,
        'api::global.global',
        'global',
        (doc) => Boolean(doc?.documentId),
        'globals',
      );
      await seedGlobalLogo(strapi);
      await seedLocalizedSingleType(
        strapi,
        'api::about.about',
        'about',
        (doc) => Boolean(doc?.documentId),
        'abouts',
        { upsertExisting: process.env.SEED_ABOUT_TEXT === 'force' },
      );
      await seedAboutMedia(strapi);
      await seedLocalizedSingleType(
        strapi,
        'api::contact.contact',
        'contact',
        (doc) => Boolean(doc?.documentId),
        'contacts',
        { upsertExisting: process.env.SEED_CONTACT_TEXT === 'force' },
      );
      await seedContactMedia(strapi);
      await seedProductCatalog(strapi);
      await configureAllContentLabels(strapi);
    } catch (error) {
      strapi.log.error('[seed] bootstrap failed');
      strapi.log.error(error);
    }
  },
};
