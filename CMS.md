# CMS (Strapi)

## Типы в админке

| Тип | Вид | Назначение |
|-----|-----|------------|
| **Главная страница** | Single | Home |
| **Глобальное** | Single | Топбар, навигация, футер, CTA |
| **О компании** | Single | About |
| **Контакты** | Single | Contact + FAQ |
| **Группа продуктов** | Collection | 7 категорий |
| **Продукт** | Collection | Карточки удобрений + фото |

Языки: **EN / TR / AR** (глобус в Content Manager).

## Nuxt

- Layout тянет Global → `useCmsCopy()`
- About / Contact / Home — свои fetch + overlay
- Locale JSON — fallback если Strapi выключен
- Каталог: `/products`, `/products/[slug]`, `/product/[slug]` ← из Strapi API (fallback: `product-catalog.json`)
- Home `/assets/*` → Cloudflare R2 через `NUXT_PUBLIC_ASSETS_CDN`

## API

```bash
curl 'http://localhost:1337/api/global?locale=en&populate=*'
curl 'http://localhost:1337/api/about?locale=tr&populate=*'
curl 'http://localhost:1337/api/contact?locale=ar&populate=*'
curl 'http://localhost:1337/api/product-groups?locale=en&sort=sortOrder:asc'
curl 'http://localhost:1337/api/products?locale=en&filters[group][slug][$eq]=drip-fertilizers&populate[cover]=true&populate[gallery]=true&populate[group]=true'
```

## Сиды

При старте `strapi develop`:

1. Locales + public permissions
2. Home text (только если нет Home, или `SEED_HOME_TEXT=force`)
3. Home media → Media Library / R2
4. Global / About / Contact upsert
5. Product catalog из `../agrofil_products`
6. Русские лейблы полей в Content Manager

Переменные:

- `SEED_PRODUCTS=force` — стереть каталог и залить заново
- `SEED_PRODUCTS=skip` — не трогать продукты
- `SEED_HOME_MEDIA=force` — перепривязать медиа Home
- `SEED_HOME_MEDIA=skip` — не трогать медиа Home
- `SEED_HOME_TEXT=force` — обновить тексты Home из JSON (иначе не затирает медиа)
- по умолчанию: upsert; если продуктов мало — auto-force

## Медиа (Cloudflare R2)

Upload через `@strapi/provider-upload-aws-s3` → R2 (S3-compatible).

Env: `R2_ACCESS_KEY_ID`, `R2_ACCESS_SECRET`, `R2_ENDPOINT`, `R2_BUCKET`, `R2_PUBLIC_URL`.

После смены env перезапусти `npm run develop`. Новые загрузки идут в R2; старые локальные `/uploads/...` остаются на диске, пока не перезальёшь.

### Home assets → R2

```bash
cd strapi && npm run migrate:home-media          # только медиа Home
cd strapi && npm run migrate:all-assets          # весь public/assets (иконки меню и т.д.)
```

Сайт по умолчанию грузит `/assets/*` с Nuxt (`public/assets`). В R2 сейчас
только Home-медиа (~92 файла); полная заливка — через `migrate:all-assets`.
Strapi Media Library уже отдаёт абсолютные URL R2.

### About media → R2

Картинки About (баннеры, impact, mission, choose/grow/quality, insights, team, trusted logos)
загружаются в Media Library при старте:

```bash
SEED_ABOUT_MEDIA=force SEED_PRODUCTS=skip SEED_HOME_MEDIA=skip npm run develop
```

- `SEED_ABOUT_MEDIA=skip` — не трогать
- `SEED_ABOUT_TEXT=force` — обновить тексты About из JSON (иначе медиа не затираются)

В админке: **О компании** → поля медиа в секциях / пунктах / участниках команды.

### Contact media → R2

Баннер Contact загружается в Media Library при старте:

```bash
SEED_CONTACT_MEDIA=force SEED_PRODUCTS=skip SEED_HOME_MEDIA=skip SEED_ABOUT_MEDIA=skip npm run develop
```

- `SEED_CONTACT_MEDIA=skip` — не трогать
- `SEED_CONTACT_TEXT=force` — обновить тексты Contact из JSON (иначе медиа не затираются)

В админке: **Контакты** → **1. Баннер** → поле **Изображение**.

### Locales

Сайт и Strapi: `en` (по умолчанию), `tr`, `ar`, `ru` (`?lang=ru`).
Русский — LTR. Локаль создаётся при старте Strapi; тексты — из `src/seeds/*.ru.json`.

## Медиа Home в админке

В **Главная страница** у секций есть поля медиа (видео, фото, иконки, логотипы).

- Добавление / замена / удаление — через Media Library (R2).
- Первый запуск прикрепляет текущие Home-ассеты: `SEED_HOME_MEDIA=force` (или авто, если hero.video пуст).
- `SEED_HOME_MEDIA=skip` — не трогать медиа Home.
