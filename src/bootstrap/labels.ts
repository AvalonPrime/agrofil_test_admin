import type { Core } from '@strapi/strapi';

export type LabelMap = Record<string, string>;

export function applyLabels(
  metadatas: Record<string, { edit?: Record<string, unknown>; list?: Record<string, unknown> }>,
  labels: LabelMap,
) {
  for (const [field, label] of Object.entries(labels)) {
    const meta = metadatas[field];
    if (!meta) {
      continue;
    }
    if (meta.edit && Object.keys(meta.edit).length > 0) {
      meta.edit = { ...meta.edit, label };
    }
    if (meta.list) {
      meta.list = { ...meta.list, label };
    }
  }
}

export async function configureContentTypeLabels(
  strapi: Core.Strapi,
  uid: string,
  labels: LabelMap,
) {
  const ctService = strapi.plugin('content-manager').service('content-types');
  const contentType = ctService.findContentType(uid);
  if (!contentType) {
    return;
  }
  const conf = await ctService.findConfiguration(contentType);
  applyLabels(conf.metadatas, labels);
  await ctService.updateConfiguration(contentType, conf);
}

export async function configureComponentLabels(
  strapi: Core.Strapi,
  uid: string,
  labels: LabelMap,
) {
  const componentService = strapi.plugin('content-manager').service('components');
  const component = componentService.findComponent(uid);
  if (!component) {
    return;
  }
  const conf = await componentService.findConfiguration(component);
  applyLabels(conf.metadatas, labels);
  await componentService.updateConfiguration(component, conf);
}

export async function configureManyLabels(
  strapi: Core.Strapi,
  contentTypes: Record<string, LabelMap>,
  components: Record<string, LabelMap>,
) {
  for (const [uid, labels] of Object.entries(contentTypes)) {
    await configureContentTypeLabels(strapi, uid, labels);
  }
  for (const [uid, labels] of Object.entries(components)) {
    await configureComponentLabels(strapi, uid, labels);
  }
}
