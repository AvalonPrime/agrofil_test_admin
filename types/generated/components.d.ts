import type { Schema, Struct } from '@strapi/strapi';

export interface AboutChoose extends Struct.ComponentSchema {
  collectionName: 'components_about_chooses';
  info: {
    displayName: '4. \u0421\u0438\u043B\u044C\u043D\u044B\u0435 \u0441\u0442\u043E\u0440\u043E\u043D\u044B';
    icon: 'star';
  };
  attributes: {
    items: Schema.Attribute.Component<'shared.text-card', true>;
    title: Schema.Attribute.Text;
  };
}

export interface AboutGrow extends Struct.ComponentSchema {
  collectionName: 'components_about_grows';
  info: {
    displayName: '5. \u0427\u0442\u043E \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u043C';
    icon: 'seed';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.label-item', true>;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.Text;
  };
}

export interface AboutHero extends Struct.ComponentSchema {
  collectionName: 'components_about_heroes';
  info: {
    description: '\u041F\u0435\u0440\u0432\u044B\u0439 \u044D\u043A\u0440\u0430\u043D About \u2014 \u0442\u0435\u043A\u0441\u0442\u044B \u0438 \u0431\u0430\u043D\u043D\u0435\u0440\u044B';
    displayName: '1. Hero';
    icon: 'picture';
  };
  attributes: {
    cardText: Schema.Attribute.Text;
    cardTitle: Schema.Attribute.String;
    cta: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    imageLeft: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    imageRight: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    title: Schema.Attribute.Text;
  };
}

export interface AboutImpact extends Struct.ComponentSchema {
  collectionName: 'components_about_impacts';
  info: {
    displayName: '2. Impact / \u0446\u0438\u0444\u0440\u044B';
    icon: 'chartBubble';
  };
  attributes: {
    exportLabel: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    iconExport: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    iconProducts: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    iconSuppliers: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    iconTeam: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    productsLabel: Schema.Attribute.String;
    suppliersLabel: Schema.Attribute.String;
    teamLabel: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface AboutInsights extends Struct.ComponentSchema {
  collectionName: 'components_about_insights';
  info: {
    displayName: '7. Insights / \u043A\u043E\u043C\u0430\u043D\u0434\u0430 intro';
    icon: 'lightbulb';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    imageInnovation: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    imageIntegrity: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    imageMain: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    imageQuality: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    innovationLabel: Schema.Attribute.String;
    integrityLabel: Schema.Attribute.String;
    qualityLabel: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.Text;
  };
}

export interface AboutMission extends Struct.ComponentSchema {
  collectionName: 'components_about_missions';
  info: {
    displayName: '3. \u041C\u0438\u0441\u0441\u0438\u044F \u0438 \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0438';
    icon: 'emotionHappy';
  };
  attributes: {
    cta: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    integrityDesc: Schema.Attribute.Text;
    integrityTitle: Schema.Attribute.String;
    qualityDesc: Schema.Attribute.Text;
    qualityTitle: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.Text;
  };
}

export interface AboutQuality extends Struct.ComponentSchema {
  collectionName: 'components_about_qualities';
  info: {
    displayName: '6. \u041A\u0430\u0447\u0435\u0441\u0442\u0432\u043E / \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0438';
    icon: 'check';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.text-card', true>;
    title: Schema.Attribute.Text;
  };
}

export interface AboutTeam extends Struct.ComponentSchema {
  collectionName: 'components_about_teams';
  info: {
    displayName: '8. \u041A\u043E\u043C\u0430\u043D\u0434\u0430';
    icon: 'user';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    members: Schema.Attribute.Component<'shared.team-member', true>;
    title: Schema.Attribute.Text;
  };
}

export interface ContactBanner extends Struct.ComponentSchema {
  collectionName: 'components_contact_banners';
  info: {
    description: '\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u0438 \u0444\u043E\u043D\u043E\u0432\u043E\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435';
    displayName: '1. \u0411\u0430\u043D\u043D\u0435\u0440';
    icon: 'picture';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    title: Schema.Attribute.String;
  };
}

export interface ContactFaq extends Struct.ComponentSchema {
  collectionName: 'components_contact_faqs';
  info: {
    displayName: '4. FAQ';
    icon: 'question';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.faq-item', true>;
    title: Schema.Attribute.Text;
  };
}

export interface ContactForm extends Struct.ComponentSchema {
  collectionName: 'components_contact_forms';
  info: {
    displayName: '3. \u0424\u043E\u0440\u043C\u0430';
    icon: 'write';
  };
  attributes: {
    emailPlaceholder: Schema.Attribute.String;
    errorMessage: Schema.Attribute.String;
    farmingAgroforestry: Schema.Attribute.String;
    farmingMixed: Schema.Attribute.String;
    farmingPlaceholder: Schema.Attribute.String;
    farmingPlantation: Schema.Attribute.String;
    messagePlaceholder: Schema.Attribute.String;
    namePlaceholder: Schema.Attribute.String;
    phonePlaceholder: Schema.Attribute.String;
    subjectAgriculture: Schema.Attribute.String;
    subjectAgronomy: Schema.Attribute.String;
    subjectHorticulture: Schema.Attribute.String;
    subjectPlaceholder: Schema.Attribute.String;
    submit: Schema.Attribute.String;
    submitNow: Schema.Attribute.String;
    successMessage: Schema.Attribute.String;
  };
}

export interface ContactReach extends Struct.ComponentSchema {
  collectionName: 'components_contact_reaches';
  info: {
    displayName: '2. \u041A\u043E\u043D\u0442\u0430\u043A\u0442\u044B';
    icon: 'phone';
  };
  attributes: {
    address: Schema.Attribute.Text;
    email: Schema.Attribute.String;
    emailExport: Schema.Attribute.String;
    emailLabel: Schema.Attribute.String;
    hoursNote: Schema.Attribute.Text;
    locationLabel: Schema.Attribute.String;
    phone: Schema.Attribute.String;
    phoneLabel: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface GlobalFooter extends Struct.ComponentSchema {
  collectionName: 'components_global_footers';
  info: {
    description: '\u0422\u0435\u043A\u0441\u0442\u044B \u0438 \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u044B \u0432 \u043F\u043E\u0434\u0432\u0430\u043B\u0435';
    displayName: '\u0424\u0443\u0442\u0435\u0440';
    icon: 'layer';
  };
  attributes: {
    address: Schema.Attribute.Text;
    description: Schema.Attribute.Text;
    marquee: Schema.Attribute.String;
    phone: Schema.Attribute.String;
    quickLinks: Schema.Attribute.String;
    utilityPages: Schema.Attribute.String;
  };
}

export interface GlobalNav extends Struct.ComponentSchema {
  collectionName: 'components_global_navs';
  info: {
    description: '\u041F\u043E\u0434\u043F\u0438\u0441\u0438 \u043F\u0443\u043D\u043A\u0442\u043E\u0432 \u043C\u0435\u043D\u044E';
    displayName: '\u041D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F';
    icon: 'bulletList';
  };
  attributes: {
    about: Schema.Attribute.String;
    blog: Schema.Attribute.String;
    blogPost: Schema.Attribute.String;
    contact: Schema.Attribute.String;
    faq: Schema.Attribute.String;
    farmPackage: Schema.Attribute.String;
    getStarted: Schema.Attribute.String;
    home: Schema.Attribute.String;
    language: Schema.Attribute.String;
    pages: Schema.Attribute.String;
    passwordProtected: Schema.Attribute.String;
    products: Schema.Attribute.String;
    service: Schema.Attribute.String;
    serviceDetails: Schema.Attribute.String;
  };
}

export interface HomeAbout extends Struct.ComponentSchema {
  collectionName: 'components_home_abouts';
  info: {
    description: 'About-\u0431\u043B\u043E\u043A \u043D\u0430 \u0433\u043B\u0430\u0432\u043D\u043E\u0439';
    displayName: '4. \u041E \u043A\u043E\u043C\u043F\u0430\u043D\u0438\u0438';
    icon: 'information';
  };
  attributes: {
    harvestLabel: Schema.Attribute.String;
    imagePrimary: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    imageSecondary: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    paragraph1: Schema.Attribute.Text;
    paragraph2: Schema.Attribute.Text;
    productsLabel: Schema.Attribute.String;
    sectionLabel: Schema.Attribute.String;
    soilLabel: Schema.Attribute.String;
    title: Schema.Attribute.Text;
    viewMoreButton: Schema.Attribute.String;
    yearsLabel: Schema.Attribute.String;
  };
}

export interface HomeChoose extends Struct.ComponentSchema {
  collectionName: 'components_home_chooses';
  info: {
    description: 'Why choose us';
    displayName: '6. \u041F\u043E\u0447\u0435\u043C\u0443 Agrofil';
    icon: 'star';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    items: Schema.Attribute.Component<'shared.text-card', true>;
    title: Schema.Attribute.Text;
  };
}

export interface HomeCta extends Struct.ComponentSchema {
  collectionName: 'components_home_ctas';
  info: {
    description: '\u041D\u0438\u0436\u043D\u0438\u0439 \u0431\u0430\u043D\u043D\u0435\u0440 \u043D\u0430 \u0433\u043B\u0430\u0432\u043D\u043E\u0439';
    displayName: '10. CTA \u2014 \u043F\u0440\u0438\u0437\u044B\u0432 \u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044E';
    icon: 'cursor';
  };
  attributes: {
    backgroundImage: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    buttonLabel: Schema.Attribute.String;
    overlayImage: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    title: Schema.Attribute.String;
  };
}

export interface HomeFocus extends Struct.ComponentSchema {
  collectionName: 'components_home_focuses';
  info: {
    description: '\u041A\u0440\u0443\u043F\u043D\u044B\u0435 \u0441\u043B\u043E\u0432\u0430 \u0438 \u0442\u0440\u0438 \u0430\u043A\u0446\u0435\u043D\u0442\u0430';
    displayName: '7. \u0424\u043E\u043A\u0443\u0441 / \u0441\u043B\u043E\u0433\u0430\u043D';
    icon: 'feather';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    items: Schema.Attribute.Component<'shared.text-card', true>;
    word1: Schema.Attribute.String;
    word2: Schema.Attribute.String;
    word3: Schema.Attribute.String;
    word4: Schema.Attribute.String;
  };
}

export interface HomeHero extends Struct.ComponentSchema {
  collectionName: 'components_home_heroes';
  info: {
    description: '\u0413\u043B\u0430\u0432\u043D\u044B\u0439 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A, \u043A\u043D\u043E\u043F\u043A\u0438, \u0432\u0438\u0434\u0435\u043E \u0438 \u0430\u0432\u0430\u0442\u0430\u0440\u044B';
    displayName: '1. Hero \u2014 \u043F\u0435\u0440\u0432\u044B\u0439 \u044D\u043A\u0440\u0430\u043D';
    icon: 'picture';
  };
  attributes: {
    avatars: Schema.Attribute.Media<'images', true> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    customersLabel: Schema.Attribute.String;
    exploreButton: Schema.Attribute.String;
    farmersLabel: Schema.Attribute.String;
    joinButton: Schema.Attribute.String;
    scrollHint: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    video: Schema.Attribute.Media<'videos'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    videoPoster: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    videoWebm: Schema.Attribute.Media<'videos'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
  };
}

export interface HomeImpact extends Struct.ComponentSchema {
  collectionName: 'components_home_impacts';
  info: {
    description: '\u0418\u0442\u043E\u0433\u043E\u0432\u044B\u0439 \u0431\u043B\u043E\u043A \u0441 \u0446\u0438\u0444\u0440\u0430\u043C\u0438 \u0438 \u0442\u0435\u043A\u0441\u0442\u043E\u043C';
    displayName: '9. \u0412\u043B\u0438\u044F\u043D\u0438\u0435 / Impact';
    icon: 'chartBubble';
  };
  attributes: {
    iconSupport: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    iconYield: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    supportLabel: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.Text;
    yieldLabel: Schema.Attribute.String;
  };
}

export interface HomeMethods extends Struct.ComponentSchema {
  collectionName: 'components_home_methods';
  info: {
    description: '\u0411\u043B\u043E\u043A product methods (farming)';
    displayName: '3. \u041C\u0435\u0442\u043E\u0434\u044B / \u043B\u0438\u043D\u0435\u0439\u043A\u0438';
    icon: 'bulletList';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.text-card', true>;
    title: Schema.Attribute.Text;
    viewButton: Schema.Attribute.String;
  };
}

export interface HomeOfferings extends Struct.ComponentSchema {
  collectionName: 'components_home_offerings';
  info: {
    description: '\u0411\u043B\u043E\u043A product groups / offerings';
    displayName: '2. \u0413\u0440\u0443\u043F\u043F\u044B \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432';
    icon: 'layer';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.text-card', true>;
    title: Schema.Attribute.Text;
  };
}

export interface HomeProcess extends Struct.ComponentSchema {
  collectionName: 'components_home_processes';
  info: {
    description: 'Process / \u0448\u0430\u0433\u0438';
    displayName: '8. \u041F\u043E\u0434\u0445\u043E\u0434 \u043A \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0430\u043C';
    icon: 'dashboard';
  };
  attributes: {
    items: Schema.Attribute.Component<'shared.text-card', true>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    viewButton: Schema.Attribute.String;
  };
}

export interface HomeProducts extends Struct.ComponentSchema {
  collectionName: 'components_home_products_sections';
  info: {
    description: '\u041A\u0430\u0440\u0443\u0441\u0435\u043B\u044C / \u0441\u043F\u0438\u0441\u043E\u043A \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432';
    displayName: '5. \u041D\u0430\u0448\u0438 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u044B';
    icon: 'shoppingCart';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.label-item', true>;
    title: Schema.Attribute.Text;
  };
}

export interface HomeTrusted extends Struct.ComponentSchema {
  collectionName: 'components_home_trusteds';
  info: {
    description: '\u0422\u0435\u043A\u0441\u0442 \u0438 \u043B\u043E\u0433\u043E\u0442\u0438\u043F\u044B \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u043E\u0432 \u043D\u0430 \u0433\u043B\u0430\u0432\u043D\u043E\u0439';
    displayName: 'Trusted \u2014 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u044B';
    icon: 'briefcase';
  };
  attributes: {
    logos: Schema.Attribute.Media<'images', true> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    text: Schema.Attribute.String;
  };
}

export interface ProductDosageRow extends Struct.ComponentSchema {
  collectionName: 'components_product_dosage_rows';
  info: {
    displayName: '\u0421\u0442\u0440\u043E\u043A\u0430 \u0434\u043E\u0437\u0438\u0440\u043E\u0432\u043A\u0438';
    icon: 'grid';
  };
  attributes: {
    application: Schema.Attribute.Text;
    dosage: Schema.Attribute.String;
    plants: Schema.Attribute.String;
  };
}

export interface ProductPackSize extends Struct.ComponentSchema {
  collectionName: 'components_product_pack_sizes';
  info: {
    displayName: '\u0424\u0430\u0441\u043E\u0432\u043A\u0430';
    icon: 'shoppingCart';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_faq_items';
  info: {
    displayName: 'FAQ \u2014 \u0432\u043E\u043F\u0440\u043E\u0441 / \u043E\u0442\u0432\u0435\u0442';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
    slug: Schema.Attribute.String;
  };
}

export interface SharedLabelItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_label_items';
  info: {
    description: '\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0443\u043D\u043A\u0442 \u0441 \u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u043C \u0444\u043E\u0442\u043E';
    displayName: '\u041F\u0443\u043D\u043A\u0442 \u0441\u043F\u0438\u0441\u043A\u0430';
    icon: 'priceTag';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    slug: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedTeamMember extends Struct.ComponentSchema {
  collectionName: 'components_shared_team_members';
  info: {
    displayName: '\u0423\u0447\u0430\u0441\u0442\u043D\u0438\u043A \u043A\u043E\u043C\u0430\u043D\u0434\u044B';
    icon: 'user';
  };
  attributes: {
    name: Schema.Attribute.String & Schema.Attribute.Required;
    photo: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    role: Schema.Attribute.String;
    slug: Schema.Attribute.String;
  };
}

export interface SharedTextCard extends Struct.ComponentSchema {
  collectionName: 'components_shared_text_cards';
  info: {
    description: '\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A + \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 + \u0438\u043A\u043E\u043D\u043A\u0430/\u0444\u043E\u0442\u043E (+ slug)';
    displayName: '\u0422\u0435\u043A\u0441\u0442\u043E\u0432\u0430\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430';
    icon: 'bulletList';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    image: Schema.Attribute.Media<'images'> &
      Schema.Attribute.SetPluginOptions<{
        i18n: {
          localized: false;
        };
      }>;
    slug: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'about.choose': AboutChoose;
      'about.grow': AboutGrow;
      'about.hero': AboutHero;
      'about.impact': AboutImpact;
      'about.insights': AboutInsights;
      'about.mission': AboutMission;
      'about.quality': AboutQuality;
      'about.team': AboutTeam;
      'contact.banner': ContactBanner;
      'contact.faq': ContactFaq;
      'contact.form': ContactForm;
      'contact.reach': ContactReach;
      'global.footer': GlobalFooter;
      'global.nav': GlobalNav;
      'home.about': HomeAbout;
      'home.choose': HomeChoose;
      'home.cta': HomeCta;
      'home.focus': HomeFocus;
      'home.hero': HomeHero;
      'home.impact': HomeImpact;
      'home.methods': HomeMethods;
      'home.offerings': HomeOfferings;
      'home.process': HomeProcess;
      'home.products': HomeProducts;
      'home.trusted': HomeTrusted;
      'product.dosage-row': ProductDosageRow;
      'product.pack-size': ProductPackSize;
      'shared.faq-item': SharedFaqItem;
      'shared.label-item': SharedLabelItem;
      'shared.team-member': SharedTeamMember;
      'shared.text-card': SharedTextCard;
    }
  }
}
