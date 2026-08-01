import type { Core, UID } from '@strapi/strapi';
import fs from 'fs';
import path from 'path';

type Seed = Record<string, unknown> & { locale: string };

const CONTENT_LOCALES = ['en', 'tr', 'ar', 'ru'] as const;
const SECONDARY_LOCALES = ['tr', 'ar', 'ru'] as const;

function loadSeed(name: string, locale: string): Seed {
  const file = path.join(process.cwd(), 'src', 'seeds', `${name}.${locale}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Seed;
}

function toData(seed: Seed) {
  const { locale: _locale, ...data } = seed;
  return data as Record<string, unknown>;
}

/**
 * Upsert a localized single type: one documentId for en/tr/ar/ru.
 * `hasContent` decides whether an existing EN row is considered seeded.
 */
export async function seedLocalizedSingleType(
  strapi: Core.Strapi,
  uid: UID.ContentType,
  seedName: string,
  hasContent: (doc: Record<string, unknown> | null) => boolean,
  tableName?: string,
  options?: { upsertExisting?: boolean },
) {
  const docs = strapi.documents(uid);
  const upsertExisting = options?.upsertExisting !== false;

  const en = (await docs.findFirst({
    locale: 'en',
  })) as Record<string, unknown> | null;

  const ready = hasContent(en);
  const keepId = ready && en?.documentId ? String(en.documentId) : null;

  if (tableName) {
    try {
      const rows = await strapi.db.connection(tableName).select('document_id').distinct();
      for (const row of rows) {
        const docId = row.document_id as string;
        if (keepId && docId === keepId) {
          continue;
        }
        try {
          await docs.delete({ documentId: docId });
          strapi.log.info(`[seed] removed orphan ${seedName} document ${docId}`);
        } catch {
          strapi.log.warn(`[seed] could not delete ${seedName} ${docId}`);
        }
      }
    } catch {
      // Table may not exist on first boot before schema sync finishes.
    }
  }

  if (ready && keepId) {
    // Always fill missing secondary locales (e.g. newly added ru)
    for (const code of SECONDARY_LOCALES) {
      const loc = (await docs.findFirst({ locale: code })) as Record<string, unknown> | null;
      if (loc && loc.locale === code) continue;
      const seed = loadSeed(seedName, code);
      await docs.update({
        documentId: keepId,
        locale: code,
        data: toData(seed),
        status: 'published',
      });
      strapi.log.info(`[seed] ${seedName} locale created (${code})`);
    }

    if (!upsertExisting) {
      strapi.log.info(
        `[seed] ${seedName} exists — skip text upsert (set SEED_${seedName.toUpperCase()}_TEXT=force to refresh)`,
      );
      return;
    }
    for (const code of CONTENT_LOCALES) {
      const seed = loadSeed(seedName, code);
      await docs.update({
        documentId: keepId,
        locale: code,
        data: toData(seed),
        status: 'published',
      });
      strapi.log.info(`[seed] ${seedName} locale upserted (${code})`);
    }
    return;
  }

  const enSeed = loadSeed(seedName, 'en');
  const created = await docs.create({
    data: toData(enSeed),
    locale: 'en',
    status: 'published',
  });
  strapi.log.info(`[seed] ${seedName} created (en)`);

  for (const code of SECONDARY_LOCALES) {
    const seed = loadSeed(seedName, code);
    await docs.update({
      documentId: created.documentId,
      locale: code,
      data: toData(seed),
      status: 'published',
    });
    strapi.log.info(`[seed] ${seedName} locale created (${code})`);
  }
}
