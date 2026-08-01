import type { Core } from '@strapi/strapi';

export async function ensurePublicPermissions(
  strapi: Core.Strapi,
  actions: string[],
) {
  const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  });
  if (!publicRole) {
    return;
  }

  for (const action of actions) {
    const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: { action, role: publicRole.id },
    });
    if (existing) {
      continue;
    }
    await strapi.db.query('plugin::users-permissions.permission').create({
      data: {
        action,
        role: publicRole.id,
      },
    });
    strapi.log.info(`[seed] public permission enabled: ${action}`);
  }
}
