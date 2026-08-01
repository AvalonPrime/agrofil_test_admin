import type { StrapiApp } from '@strapi/strapi/admin';

/**
 * Админка: русские названия типов.
 * Контент сайта: EN / TR / AR через i18n в Content Manager.
 * Подробнее: CMS.md
 */
export default {
  config: {
    locales: ['ru', 'en'],
    translations: {
      ru: {
        'content-manager.content-types.api::home.home': 'Главная страница',
        'content-manager.content-types.api::global.global': 'Глобальное (шапка / футер)',
        'content-manager.content-types.api::about.about': 'О компании',
        'content-manager.content-types.api::contact.contact': 'Контакты',
        'content-manager.content-types.api::product-group.product-group': 'Группа продуктов',
        'content-manager.content-types.api::product.product': 'Продукт',
        Home: 'Главная страница',
        Global: 'Глобальное',
        About: 'О компании',
        Contact: 'Контакты',
      },
      en: {
        'content-manager.content-types.api::home.home': 'Home page',
        'content-manager.content-types.api::global.global': 'Global (header / footer)',
        'content-manager.content-types.api::about.about': 'About page',
        'content-manager.content-types.api::contact.contact': 'Contact page',
        'content-manager.content-types.api::product-group.product-group': 'Product group',
        'content-manager.content-types.api::product.product': 'Product',
      },
    },
  },
  bootstrap(_app: StrapiApp) {},
};
