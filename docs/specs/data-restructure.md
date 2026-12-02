# Спека: перестройка структуры данных (категории → товары → страницы)

> **02.12.2026 — адреса изменены.** Дерево категорий осталось для группировки, но публичные
> адреса стали плоскими: `/arenda-{slug}-v-{city}` для категорий и товаров.
> Актуальная спека — `docs/specs/catalog-urls.md`; таблица URL ниже описывает состояние до этого изменения.

## Дополнение: классификация макета, 02.12.2026

Локально применена новая структура: 5 корней («Уборка снега», «Коммунальная»,
«Строительная», «Перевозки», «Подъёмная») и 17 подкатегорий из согласованного списка.
Каждая подкатегория получила соответствующее изображение из `STR_site_Folder/Links`.
Корни служат группировкой; товар допускается только в категории с родителем.
Без категории товар обязательно неопубликован. API и форма администратора запрещают
назначение товара корню и превращение категории с товарами в корневую.

Одноразовый локальный преобразователь: `scripts/restructure-catalog.ts`.
Сначала обязательный полный pg_dump; снимок перед переносом хранится в `.data/backups`.
Скрипт запрещает удалённую БД, повторное применение, перезапись JSON-снимка и работу
при наличии заявок. Перенос выполняется транзакцией, ID товаров сохраняются.
Объединены разновидности экскаваторов; обычные автокраны из смешанной категории
отделены от башенных. Не подходящие новой классификации товары остаются черновиками
без категории. Привязки страниц, баннеров и похожих категорий перенесены по карте;
FAQ без соответствия сохранены как неопубликованные GLOBAL, не попадают на главную.
Старые категории удалены; новые 301
не создавались согласно согласованному решению. Старые тексты категорий и цены
не перенесены автоматически; они остаются в полном резервном дампе.

Результат: 481 товар, из них 313 с подкатегорией, 168 без категории и неопубликованы;
293 опубликованы. Production не затронут. Старый seed нельзя применять к новой
структуре; защита проверяет это перед записью.

Порядок категорий по макету: корни 10–50 («Уборка снега», «Коммунальная»,
«Строительная», «Перевозки», «Подъёмная»), подкатегории 10–170 в порядке карточек
`STR_site.ai` — общий список главной и списки страниц категорий сортируются по
`Category.sortOrder`. Данные выставляет миграция `20261202120000_category_sort_order`;
значение правится в админке полем «Порядок».

| | |
|---|---|
| Статус | **✅ реализовано и проверено 01.12.2026** (миграция `20261201000000_data_restructure`) |
| Цель | одна вложенная сущность «категория», товары внутри категорий, все прочие страницы — в корне |
| Не входит | 301-редиректы для старых адресов (решение заказчика: не нужны) |

## Что меняем (заказчик)

- **Категории** — с возможностью вложенности друг в друга, публично живут под префиксом `/catalog`.
- **Товары** крепятся к категории; неопубликованный товар может быть без категории.
- **Страницы** идут сразу из главной (корень `/{slug}`).
- Наши **виды техники** → категории, у них родитель — та категория, к которой они привязаны сейчас.
- Наши **услуги** → просто страницы.

## Целевые сущности

### `Category` (слияние `Category` + `EquipmentType`)
- `id`, `parentId?`, `parent`, `children` — самовложенность.
- `slug` — **глобально уникальный** (`@unique`), используется в адресе.
- `title`, `nameGenitive?` (было у вида), `h1?`, `shortDesc?`.
- Тексты: `description?` (было у раздела), `descriptionTop?`, `worksPerformed?` (markdown).
- Медиа/оформление: `colorTheme`, `image?`, `gallery String[]`.
- Цена и условия (было у вида): `priceFrom Decimal?`, `priceUnit`, `minOrder?`,
  `deliveryTerms?`, `deliveryPrice Decimal?`, `crewAvailable`, `withoutCrewAvailable`.
- SEO: `seoTitle?`, `seoDescription?`, `seoText?`.
- `sortOrder`, `isPublished`, `createdAt`, `updatedAt`.
- Связи: `products Product[]`, `faq FaqItem[]`, `relatedFrom/relatedTo RelatedCategory[]`,
  `banners Banner[]`, `pages Page[]` (m2m, было `Service.equipmentTypes`).
- Публично: если у категории есть товары — посадочная с таблицей моделей; если есть дети —
  список подкатегорий. Возможно и то, и другое.

### `Product` (бывш. `EquipmentModel`) + `ProductSpec` (бывш. `EquipmentSpec`)
- `id`, `slug` (`@@unique([categoryId, slug])`), `categoryId?`, `category`.
- `brand`, `model`, `shortDesc?`, `pricePerShift?`, `pricePerHour?`, `photos String[]`.
- `isPublished` (`@default(false)`), `sortOrder`, `createdAt/updatedAt`.
- `specs ProductSpec[]`, `leads Lead[]`.
- Правило: опубликованный товар обязан иметь категорию; неопубликованный может быть без неё
  (сохраняем поведение текущего `admin-catalog`).

### `RelatedCategory` (бывш. `RelatedType`)
- `(sourceId, targetId)` — перелинковка «похожие категории», порядок задаёт редактор.

### `Page` (слияние `Page` + `Service`)
- `id`, `slug` (`@unique`), `title`.
- `description?`, `image?` (было у услуги), `content?` (markdown, было `Page.content`),
  `contentBottom?` (было `Service.descriptionBottom`).
- `seoTitle?`, `seoDescription?`, `seoText?`.
- `showOnHome Boolean @default(false)` — страницы, которые показывает блок «Услуги» на главной.
- `sortOrder`, `isPublished`, `createdAt`, `updatedAt`.
- Связи: `faq FaqItem[]`, `categories Category[]` (m2m), `banners Banner[]`.

> Открытый вопрос №3: как помечать «бывшие услуги» на главной — флаг `showOnHome`
> (предлагается) или дискриминатор `kind` (`PAGE`/`SERVICE`).

### `FaqItem`
- `scope`: `GLOBAL | CATEGORY | PAGE` (было `TYPE`/`SERVICE`).
- `categoryId?` (было `equipmentTypeId`), `pageId?` (было `serviceId`).

### `Banner`
- Связи: `categories Category[]`, `pages Page[]` (было `types`/`services`).

### `Lead`
- `categoryId?` (было `equipmentTypeId`), `productId?` (было `equipmentModelId`).

Без изменений: `City`, `SiteSettings`, `Advantage`, `WorkStep`, `TrustStat`, `Redirect`,
`AdminUser`, `AdminSession`.

## Карта URL

| URL | Что | Данные |
|---|---|---|
| `/catalog` | каталог, корневые категории | `GET /api/catalog` |
| `/catalog/{slug}` | категория верхнего уровня | `GET /api/catalog/route?path=` |
| `/catalog/{parent}/{child}` | вложенная категория (глубина по дереву) | `GET /api/catalog/route?path=` |
| `/catalog/…/{category}/{product}` | товар (последний сегмент пути) | `GET /api/catalog/route?path=` |
| `/{slug}` | страница (в т.ч. бывшие услуги) | `GET /api/pages/{slug}` |
| `/kontakty`, `/stoimost` | прежние статически-серверные страницы | без изменений |

- Вложенный `/catalog/…`: путь проходится по дереву — каждый сегмент должен быть ребёнком
  предыдущего (`parentId`); если последний сегмент не категория, а товар этой категории —
  отдаётся страница товара. `slug` категорий и товаров — глобально уникальный, это исключает
  неоднозначность и не требует частичных индексов по nullable `parentId`.
- Удаляются маршруты `/katalog/*`, `/arenda-*`, `/uslugi/*` — старые адреса без 301.
- Нормализация слеша (`/path/` → `/path`) остаётся (это не slug-редирект; см. вопрос №4).

## Публичный API

- `GET /api/catalog` — корневые/все опубликованные категории с деревом.
- `GET /api/catalog/route?path=` — резолв пути: `{ kind: "category", category }` или `{ kind: "product", product, category }`.
- `GET /api/home` — категории дерева, товары, страницы `showOnHome`, блоки, FAQ `GLOBAL`.
- `GET /api/pages/{slug}` — страница; markdown → HTML.
- `GET /api/site` — без изменений.
- `GET /api/services*` — удаляются (услуги = страницы).

## Соответствие «было → стало» (файлы и код)

| Было | Стало |
|---|---|
| `EquipmentType`, `Category` | `Category` (`parentId`) |
| `EquipmentModel`, `EquipmentSpec` | `Product`, `ProductSpec` |
| `RelatedType` | `RelatedCategory` |
| `Service` | `Page` |
| `FaqScope.TYPE/SERVICE` | `CATEGORY`/`PAGE` |
| `Lead.equipmentTypeId/equipmentModelId` | `categoryId`/`productId` |
| `/katalog`, `/arenda-*`, `/uslugi/*` | `/catalog/*`, `/{slug}` |
| `toTypeCard`, `toHomeModel` | `toCategoryCard`, `toProductCard` |
| `server/api/admin/catalog/{categories,types,models}` | `.../{categories,products}` |
| `server/api/admin/services/*` | влито в `server/api/admin/pages/*` |

Затронуты: `server/api/{catalog,landing,model,home,rental-route,services,pages,banners}`,
`server/utils/{dto,catalog-admin,catalog-slugs,page-slugs,services-admin,pages-admin,content-admin,banners-admin,catalog-import,service-equipment}`, `server/routes/{sitemap,robots}`,
`server/middleware/{admin-auth,redirects}`, `app/pages/**`, `app/components/**`,
`app/types/*`, `shared/schemas/*`, `app/utils/admin-*-forms.ts`, `app/utils/admin-guide.ts`,
`scripts/{import-catalog,load-catalog,deduplicate-catalog,fill-*}`, `prisma/seed.ts`, `tests/*`.

## Миграция данных (одна, с сохранением данных)

1. `pg_dump` перед применением; миграция коммитится и проверяется на копии БД (AGENTS.md, prod).
2. `categories`: добавить `parent_id` и колонки вида; **скопировать** строки `equipment_types`
   в `categories`, где `parent_id = equipment_types.category_id`.
3. `equipment_models.type_id` переназначить на новые `categories.id`; переименовать в `products`
   с `category_id`; `equipment_specs` → `product_specs`; `related_types` → `related_categories`.
4. `services` → `pages`: добавить колонки, вставить услуги как страницы с `show_on_home`
   (`descriptionTop`→`content`, `descriptionBottom`→`contentBottom`), переназначить
   `faq_items.service_id`→`page_id`, `_BannerToService`→`_BannerToPage`,
   `_EquipmentTypeToService`→`_CategoryToPage`; удалить `services`.
5. `leads`: `equipment_type_id`→`category_id`, `equipment_model_id`→`product_id`.
6. `ALTER TYPE "FaqScope" RENAME VALUE 'TYPE' TO 'CATEGORY'` и `'SERVICE' TO 'PAGE'`.
7. Проверка: количество строк до/после, выборочная сверка категорий-детей и страниц-услуг.

## План слайсов

1. **data-restructure-schema** — схема, миграция, `seed.ts`, Prisma-клиент, типы/схемы.
2. **data-restructure-public** — публичные API, роуты, SEO (sitemap/robots/JSON-LD/крошки), компоненты.
3. **data-restructure-admin** — админ-API и экраны (каталог/товары/страницы/контент/баннеры),
   `admin-guide.ts`, дашборд.
4. **data-restructure-scripts-tests** — импорт/загрузка каталога, тесты, обновление `TODO.md`.

## Готово, когда

- `prisma validate` и `npm run typecheck` без ошибок; `npm run lint` и `npm test` зелёные.
- Миграция на копии прод-БД сохраняет данные; счётчики категорий/товаров/страниц совпадают.
- `/catalog`, `/catalog/{slug}` (категория и товар), `/{slug}` (страница) отдают 200;
  старые `/katalog`, `/arenda-*`, `/uslugi/*` — 404 без редиректов.
- sitemap содержит новые адреса; админка правит категории, товары и страницы;
  руководство `admin-guide.ts` соответствует интерфейсу (тест руководства зелёный).

## Открытые вопросы — решены

| # | Вопрос | Решение |
|---|---|---|
| 1 | Вложенный или плоский URL | **вложенный** `/catalog/{parent}/{child}`, `slug` глобально уникальный |
| 2 | Товар в адресе | последний сегмент пути категории: `/catalog/…/{category}/{product}` |
| 3 | «Услуги» на главной | флаг `Page.showOnHome` |
| 4 | Нормализация слеша | оставлена (`/path/` → 301 `/path`) |
| 5 | Отдельный `/uslugi` | убран; услуги-страницы только в корне |

## Проверено 01.12.2026 (миграция на копии локальной БД, `nuxt build`, preview на :3999)

- Миграция `migrate deploy` применена без ошибок; `migrate diff` — «No difference detected».
- Данные сохранены: категорий 43 (4 корня + 39 детей), товаров 458, характеристик 3892,
  страниц 6 (политика + 5 услуг, `showOnHome`), FAQ 61 (`GLOBAL` 11 / `CATEGORY` 30 / `PAGE` 20),
  связи `_CategoryToPage` 25; резервная копия до миграции снята.
- `npm run lint` — 0 ошибок; `npm test` — 423/423; `npm run typecheck` — 0; `npm run build` — успешно.
- Маршруты (preview): `/`, `/catalog`, `/catalog/{root}`, `/catalog/{root}/{child}`,
  `/catalog/{root}/{child}/{product}`, `/{slug}` — **200**; `/katalog`, `/uslugi/*`, `/arenda-*` — **404**.
- `/sitemap.xml` — 464 URL, старых адресов нет; `/api/catalog`, `/api/home`,
  `/api/catalog/route`, `/api/pages/{slug}` отдают новые DTO.
