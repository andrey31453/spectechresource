/**
 * Сид: справочник каталога + минимальный демо-контент для вёрстки.
 *
 * Данные каталога (4 корневые категории, 39 подкатегорий) взяты из docs/tz-structured.md §6.
 * Идемпотентен: справочники пишутся через upsert по slug (товары — по `(categoryId, brand, model)`),
 * FAQ — по тексту вопроса (демо-ответы обновляются).
 *
 * ⚠️ Всё, что помечено ДЕМО (телефон, цифры доверия, цены, модели, тексты),
 * подлежит замене реальными данными заказчика через админку.
 */
import "dotenv/config";
import { modelSlug } from "../shared/utils/model-slug";
import { aboutPageSeed, aboutReviewSeed, aboutThankLetterSeed, contractPageSeed } from "./about-page-data";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Prisma 7 без Rust-движка: подключение только через driver adapter.
const adapter = new PrismaPg({ connectionString: process.env["DATABASE_URL"] });
const prisma = new PrismaClient({ adapter });

/**
 * ДЕМО-фотографии парка: `docs/images-demo.md`. Файлы лежат в `public/landing/images/tech/`.
 * Заменяются снимками собственного парка один к одному, разметка не правится.
 */
const PHOTO = {
  excavator: "/landing/images/tech/mashinist.webp",
  site: "/landing/images/tech/na-obekte.webp",
  earthworks: "/landing/images/tech/usluga-zemlyanye.webp",
  fleet: "/landing/images/tech/park.webp",
  crane: "/landing/images/tech/hero.webp",
  delivery: "/landing/images/tech/podacha.webp",
  haul: "/landing/images/tech/usluga-vyvoz.webp",
  trailer: "/landing/images/tech/usluga-perevozka.webp",
  grading: "/landing/images/tech/usluga-planirovka.webp",
  documents: "/landing/images/tech/dokumenty.webp",
  repair: "/landing/images/tech/remont.webp",
  demolition: "/landing/images/tech/usluga-demontazh.webp",
} as const;

// ДЕМО: h1, короткие описания, фото и SEO-тексты — заменить реальными через админку.
const categories = [
  {
    "slug": "zemlyanye-raboty",
    "title": "Земляные работы",
    "shortDesc": "Снять грунт, выкопать котлован или траншею, забить сваи: экскаваторы и сваебойная техника с экипажем, доставка на объект.",
    "description": "Подберём экскаватор для котлована, траншеи под коммуникации или планировки участка. Если нужно подготовить свайное основание, поможем выбрать сваебойную технику под условия площадки. Учтём объём работ и доступ к месту проведения работ.",
    "colorTheme": "WHITE",
    "sortOrder": 10,
    "h1": "Земляные работы",
    "image": "/landing/images/tech/park.webp",
    "seoTitle": "Земляные работы",
    "seoDescription": "Снять грунт, выкопать котлован или траншею, забить сваи: экскаваторы и сваебойная техника с экипажем, доставка на объект.",
    "seoText": "Подберём экскаватор для котлована, траншеи под коммуникации или планировки участка. Если нужно подготовить свайное основание, поможем выбрать сваебойную технику под условия площадки. Учтём объём работ и доступ к месту проведения работ."
  },
  {
    "slug": "pogruzka-i-podem",
    "title": "Погрузка и подъём",
    "shortDesc": "Разгрузить машину, поднять груз на высоту, смонтировать конструкцию: погрузчики, автокраны, гусеничные краны и автовышки.",
    "description": "Поможем подобрать технику для разгрузки материалов, перемещения паллет и подачи грузов на высоту. Для монтажа конструкций предложим кран, а для обслуживания фасадов и работ на высоте — автовышку. Уточним массу груза, необходимый вылет и ограничения подъезда, чтобы подобрать подходящую машину.",
    "colorTheme": "ORANGE",
    "sortOrder": 20,
    "h1": "Погрузка и подъём",
    "image": "/landing/images/tech/park.webp",
    "seoTitle": "Погрузка и подъём",
    "seoDescription": "Разгрузить машину, поднять груз на высоту, смонтировать конструкцию: погрузчики, автокраны, гусеничные краны и автовышки.",
    "seoText": "Поможем подобрать технику для разгрузки материалов, перемещения паллет и подачи грузов на высоту. Для монтажа конструкций предложим кран, а для обслуживания фасадов и работ на высоте — автовышку. Уточним массу груза, необходимый вылет и ограничения подъезда, чтобы подобрать подходящую машину."
  },
  {
    "slug": "dorogi-i-stroyka",
    "title": "Дороги и стройплощадка",
    "shortDesc": "Подготовить основание, уложить асфальт, залить бетон: дорожно-ремонтная и строительная техника под линейные и площадные работы.",
    "description": "Подберём технику для подготовки и уплотнения основания, дорожного ремонта и укладки асфальта. Для бетонных работ поможем выбрать оборудование под объём и условия подачи смеси. Можно подобрать машину как для отдельного этапа, так и для нескольких последовательных работ на площадке.",
    "colorTheme": "BLACK",
    "sortOrder": 30,
    "h1": "Дороги и стройплощадка",
    "image": "/landing/images/tech/park.webp",
    "seoTitle": "Дороги и стройплощадка",
    "seoDescription": "Подготовить основание, уложить асфальт, залить бетон: дорожно-ремонтная и строительная техника под линейные и площадные работы.",
    "seoText": "Подберём технику для подготовки и уплотнения основания, дорожного ремонта и укладки асфальта. Для бетонных работ поможем выбрать оборудование под объём и условия подачи смеси. Можно подобрать машину как для отдельного этапа, так и для нескольких последовательных работ на площадке."
  },
  {
    "slug": "perevozki-i-kommunalka",
    "title": "Перевозки и коммунальное хозяйство",
    "shortDesc": "Вывезти грунт и мусор, перевезти технику, прочистить сети и полить дороги: самосвалы, манипуляторы, тралы и коммунальные машины.",
    "description": "Поможем организовать перевозку техники и материалов, подобрать транспорт для вывоза грунта или строительного мусора. Для обслуживания территории предложим коммунальные машины для полива, уборки и прочистки сетей. При подборе учтём маршрут, объём груза и условия подъезда.",
    "colorTheme": "WHITE",
    "sortOrder": 40,
    "h1": "Перевозки и коммунальное хозяйство",
    "image": "/landing/images/tech/park.webp",
    "seoTitle": "Перевозки и коммунальное хозяйство",
    "seoDescription": "Вывезти грунт и мусор, перевезти технику, прочистить сети и полить дороги: самосвалы, манипуляторы, тралы и коммунальные машины.",
    "seoText": "Поможем организовать перевозку техники и материалов, подобрать транспорт для вывоза грунта или строительного мусора. Для обслуживания территории предложим коммунальные машины для полива, уборки и прочистки сетей. При подборе учтём маршрут, объём груза и условия подъезда."
  }
];

type TypeSeed = {
  categorySlug: string;
  slug: string;
  name: string;
  nameGenitive: string;
  priceUnit?: "SHIFT" | "HOUR" | "PER_METER";
};

// 39 видов техники — порядок и слаги строго по ТЗ.
const types: TypeSeed[] = [
  // Землеройная (9)
  { categorySlug: "zemlyanye-raboty", slug: "gusenichnogo-ekskavatora", name: "Гусеничные экскаваторы", nameGenitive: "гусеничного экскаватора" },
  { categorySlug: "zemlyanye-raboty", slug: "kolesnogo-ekskavatora", name: "Колёсные экскаваторы", nameGenitive: "колёсного экскаватора" },
  { categorySlug: "zemlyanye-raboty", slug: "ekskavatora-razrushitelya", name: "Экскаваторы-разрушители", nameGenitive: "экскаватора-разрушителя" },
  { categorySlug: "zemlyanye-raboty", slug: "plavayushchego-ekskavatora", name: "Плавающие экскаваторы", nameGenitive: "плавающего экскаватора" },
  { categorySlug: "zemlyanye-raboty", slug: "ekskavatora-planirovshchika", name: "Экскаваторы-планировщики", nameGenitive: "экскаватора-планировщика" },
  { categorySlug: "zemlyanye-raboty", slug: "ekskavatora-pogruzchika", name: "Экскаваторы-погрузчики", nameGenitive: "экскаватора-погрузчика" },
  { categorySlug: "zemlyanye-raboty", slug: "mini-ekskavatora", name: "Мини-экскаваторы", nameGenitive: "мини-экскаватора" },
  { categorySlug: "zemlyanye-raboty", slug: "transheekopatelya", name: "Траншеекопатели", nameGenitive: "траншеекопателя", priceUnit: "PER_METER" },
  { categorySlug: "zemlyanye-raboty", slug: "ekskavatora-s-dlinnoy-streloy", name: "Экскаваторы с длинной стрелой", nameGenitive: "экскаватора с длинной стрелой" },
  // Погрузочная (4)
  { categorySlug: "pogruzka-i-podem", slug: "mini-pogruzchika", name: "Мини-погрузчики", nameGenitive: "мини-погрузчика" },
  { categorySlug: "pogruzka-i-podem", slug: "vilochnogo-pogruzchika", name: "Вилочные погрузчики", nameGenitive: "вилочного погрузчика" },
  { categorySlug: "pogruzka-i-podem", slug: "teleskopicheskogo-pogruzchika", name: "Телескопические погрузчики", nameGenitive: "телескопического погрузчика" },
  { categorySlug: "pogruzka-i-podem", slug: "frontalnogo-pogruzchika", name: "Фронтальные погрузчики", nameGenitive: "фронтального погрузчика" },
  // Подъёмная (4)
  { categorySlug: "pogruzka-i-podem", slug: "avtokrana", name: "Автокраны", nameGenitive: "автокрана" },
  { categorySlug: "pogruzka-i-podem", slug: "bashennogo-avtokrana", name: "Башенные автокраны", nameGenitive: "башенного автокрана" },
  { categorySlug: "pogruzka-i-podem", slug: "gusenichnogo-krana", name: "Гусеничные краны", nameGenitive: "гусеничного крана" },
  { categorySlug: "pogruzka-i-podem", slug: "avtovyshki", name: "Автовышки", nameGenitive: "автовышки" },
  // Дорожно-ремонтная (7)
  { categorySlug: "dorogi-i-stroyka", slug: "avtogreydera", name: "Автогрейдеры", nameGenitive: "автогрейдера" },
  { categorySlug: "dorogi-i-stroyka", slug: "asfaltoukladchika", name: "Асфальтоукладчики", nameGenitive: "асфальтоукладчика" },
  { categorySlug: "dorogi-i-stroyka", slug: "buldozera", name: "Бульдозеры", nameGenitive: "бульдозера" },
  { categorySlug: "dorogi-i-stroyka", slug: "gidromolota", name: "Гидромолоты", nameGenitive: "гидромолота" },
  { categorySlug: "dorogi-i-stroyka", slug: "dorozhnoy-frezy", name: "Дорожные фрезы", nameGenitive: "дорожной фрезы" },
  { categorySlug: "dorogi-i-stroyka", slug: "katka", name: "Катки", nameGenitive: "катка" },
  { categorySlug: "dorogi-i-stroyka", slug: "kompressora", name: "Компрессоры", nameGenitive: "компрессора" },
  // Строительная (5)
  { categorySlug: "dorogi-i-stroyka", slug: "avtobetononasosa", name: "Автобетононасосы", nameGenitive: "автобетононасоса" },
  { categorySlug: "dorogi-i-stroyka", slug: "avtobetonosmesitelya", name: "Автобетоносмесители", nameGenitive: "автобетоносмесителя" },
  { categorySlug: "dorogi-i-stroyka", slug: "vibropogruzhatelya", name: "Вибропогружатели", nameGenitive: "вибропогружателя" },
  { categorySlug: "dorogi-i-stroyka", slug: "greyfera", name: "Грейферы", nameGenitive: "грейфера" },
  { categorySlug: "dorogi-i-stroyka", slug: "podemnika", name: "Подъёмники", nameGenitive: "подъёмника" },
  // Транспортная (5)
  { categorySlug: "perevozki-i-kommunalka", slug: "manipulyatora", name: "Манипуляторы", nameGenitive: "манипулятора" },
  { categorySlug: "perevozki-i-kommunalka", slug: "dlinnomera", name: "Длинномеры", nameGenitive: "длинномера" },
  { categorySlug: "perevozki-i-kommunalka", slug: "samosvala", name: "Самосвалы", nameGenitive: "самосвала" },
  { categorySlug: "perevozki-i-kommunalka", slug: "nizkoramnoy-platformy", name: "Низкорамные платформы (тралы)", nameGenitive: "низкорамной платформы (трала)" },
  { categorySlug: "perevozki-i-kommunalka", slug: "bortovoy-mashiny", name: "Бортовые машины", nameGenitive: "бортовой машины" },
  // Коммунальная (4)
  { categorySlug: "perevozki-i-kommunalka", slug: "ilososa", name: "Илососы", nameGenitive: "илососа" },
  { categorySlug: "perevozki-i-kommunalka", slug: "polivomoechnoy-mashiny", name: "Поливомоечные машины", nameGenitive: "поливомоечной машины" },
  { categorySlug: "perevozki-i-kommunalka", slug: "vodovoza", name: "Водовозы", nameGenitive: "водовоза" },
  { categorySlug: "perevozki-i-kommunalka", slug: "vakuumnoy-mashiny", name: "Вакуумные машины", nameGenitive: "вакуумной машины" },
  // Сваебойная (1)
  { categorySlug: "zemlyanye-raboty", slug: "svaeboynoy-ustanovki", name: "Сваебойные установки", nameGenitive: "сваебойной установки" },
];

type TypeDetail = {
  /** ДЕМО-цена «от»; ставится, только если админ ещё не задал свою. */
  priceFrom: string;
  minOrder: string;
  /** Markdown для блока «Какие работы выполняем». */
  works: string;
  /** ДЕМО-фото: первое — обложка вида (каталог), все — галерея на посадочной. */
  photos: string[];
  /** Уникальный SEO-текст вида; если нет — поле остаётся пустым. */
  seoText?: string;
};

// ДЕМО-данные по видам: цена «от», минимальный заказ, работы и фото.
// Цену проставляем только в пустое поле, остальное — тоже только если поле пустое:
// правки, сделанные в админке, сид не затирает.
const typeDetails: Record<string, TypeDetail> = {
  // Землеройная (9)
  "gusenichnogo-ekskavatora": {
    priceFrom: "26000.00",
    minOrder: "4 часа",
    works:
      "Котлованы, траншеи, обратная засыпка и погрузка грунта.\n\n- ковши 0,6–1,2 м³ под объём работ;\n- работа на грунтах I–IV категории;\n- гидромолот и планировочный ковш по запросу.",
    photos: [PHOTO.excavator, PHOTO.earthworks, PHOTO.site],
    seoText:
      "Гусеничный экскаватор берут, когда нужен объём: котлован под фундамент, траншеи под коммуникации, замена грунта. Машина уверенно идёт по слабым грунтам, где колёсная техника буксует.\n\nНа объект доставляем тралом, подача — от 4 часов по Москве. Работает машинист с допуском, смена 8 часов, топливо и доставку считаем заранее.",
  },
  "kolesnogo-ekskavatora": {
    priceFrom: "22000.00",
    minOrder: "4 часа",
    works:
      "Земляные работы там, где нужны частые переезды по площадке.\n\n- передвижение своим ходом без трала;\n- копание траншей и приямков;\n- погрузка грунта в самосвал.",
    photos: [PHOTO.excavator, PHOTO.site],
  },
  "ekskavatora-razrushitelya": {
    priceFrom: "32000.00",
    minOrder: "4 часа",
    works:
      "Снос зданий и сооружений, дробление железобетона.\n\n- гидроножницы и гидромолот;\n- работа по высоте до 20 м;\n- сортировка обломков для вывоза.",
    photos: [PHOTO.demolition, PHOTO.site],
  },
  "plavayushchego-ekskavatora": {
    priceFrom: "38000.00",
    minOrder: "смена 8 часов",
    works:
      "Дноуглубление и расчистка водоёмов, работа с берега и с воды.\n\n- разработка грунта под водой;\n- очистка прудов и каналов;\n- укрепление береговой линии.",
    photos: [PHOTO.earthworks, PHOTO.site],
  },
  "ekskavatora-planirovshchika": {
    priceFrom: "24000.00",
    minOrder: "4 часа",
    works:
      "Планировка участка под отметку, откосы и благоустройство.\n\n- планировочный ковш и лазерный контроль;\n- формирование откосов и берм;\n- подготовка основания под дорогу или газон.",
    photos: [PHOTO.grading, PHOTO.excavator],
  },
  "ekskavatora-pogruzchika": {
    priceFrom: "21000.00",
    minOrder: "4 часа",
    works:
      "Земляные и погрузочные работы одной машиной.\n\n- ковш и гидромолот на одной базе;\n- переезды своим ходом по городу;\n- погрузка грунта и материалов.",
    photos: [PHOTO.excavator, PHOTO.fleet],
  },
  "mini-ekskavatora": {
    priceFrom: "13500.00",
    minOrder: "4 часа",
    works:
      "Работы на ограниченной площади и внутри помещений.\n\n- ширина от 1,4 м, проезд в ворота;\n- траншеи под коммуникации и дренаж;\n- демонтаж стяжки и небольших конструкций.",
    photos: [PHOTO.excavator, PHOTO.site],
    seoText:
      "Мини-экскаватор нужен там, где большая машина не развернётся: двор, подвал, узкий проезд, участок с готовым благоустройством. Ширина от 1,4 м позволяет заехать в стандартные ворота.\n\nДоставляем на мини-трале или прицепной платформе, смена 8 часов, минимальный заказ — 4 часа.",
  },
  "transheekopatelya": {
    priceFrom: "900.00",
    minOrder: "10 погонных метров",
    works:
      "Траншеи под кабель, трубу и дренаж с минимальным повреждением покрытия.\n\n- глубина до 1,6 м;\n- узкая траншея без вскрытия всего участка;\n- работа на грунтах I–III категории.",
    photos: [PHOTO.earthworks, PHOTO.site],
  },
  "ekskavatora-s-dlinnoy-streloy": {
    priceFrom: "34000.00",
    minOrder: "смена 8 часов",
    works:
      "Разработка грунта на большом вылете без подъезда к кромке.\n\n- очистка водоёмов и каналов;\n- работа через откос или ограждение;\n- выемка грунта на глубине до 12 м.",
    photos: [PHOTO.earthworks, PHOTO.excavator],
  },
  // Погрузочная (4)
  "mini-pogruzchika": {
    priceFrom: "9000.00",
    minOrder: "4 часа",
    works:
      "Уборка и перемещение материалов на площадке, погрузка в самосвал.\n\n- ковш, вилы и щётка в комплекте;\n- проезд в ворота и работу в помещении;\n- доступен без экипажа при допуске арендатора.",
    photos: [PHOTO.fleet, PHOTO.site],
    seoText:
      "Мини-погрузчик заменяет бригаду на уборке площадки: сгрести мусор, перекидать грунт, загрузить самосвал, подмести покрытие. Управляется одним оператором, разворачивается на пятачке.\n\nСдаём с экипажем или без — если у вас есть обученный оператор и своя ответственность за эксплуатацию.",
  },
  "vilochnogo-pogruzchika": {
    priceFrom: "11000.00",
    minOrder: "4 часа",
    works:
      "Разгрузка и штабелирование паллет, контейнеров и стройматериалов.\n\n- грузоподъёмность 1,5–5 т;\n- вилы, ковш и захват для бочек;\n- работа на складе и в открытом дворе.",
    photos: [PHOTO.fleet, PHOTO.documents],
  },
  "teleskopicheskogo-pogruzchika": {
    priceFrom: "16000.00",
    minOrder: "4 часа",
    works:
      "Подача грузов на высоту и через препятствия.\n\n- вылет стрелы до 17 м;\n- ковш, вилы и люлька;\n- работа на кровле и верхних этажах.",
    photos: [PHOTO.fleet, PHOTO.crane],
  },
  "frontalnogo-pogruzchika": {
    priceFrom: "18000.00",
    minOrder: "4 часа",
    works:
      "Погрузка сыпучих материалов и планировка площадки.\n\n- ковш 1,5–3 м³;\n- работа в карьере и на складе инертных;\n- расчистка снега и мусора.",
    photos: [PHOTO.fleet, PHOTO.earthworks],
  },
  // Подъёмная (4)
  "avtokrana": {
    priceFrom: "18000.00",
    minOrder: "4 часа",
    works:
      "Монтаж, разгрузка и перемещение грузов на объекте.\n\n- грузоподъёмность 16–50 т;\n- вылет стрелы до 30 м, работа с гуськом;\n- подбор крана по весу груза и вылету.",
    photos: [PHOTO.crane, PHOTO.fleet],
    seoText:
      "Автокран подбираем по двум параметрам: вес груза и вылет стрелы. Если груз тяжёлый, а подъезд близкий — хватит 16–25 т; для монтажа на расстоянии нужен кран с большим вылетом.\n\nСтоимость считаем за смену 8 часов с учётом подачи. В заявке укажите вес, габариты груза и адрес — подберём кран и пришлём КП.",
  },
  "bashennogo-avtokrana": {
    priceFrom: "42000.00",
    minOrder: "смена 8 часов",
    works:
      "Монтаж конструкций на высоте с большой зоной обслуживания.\n\n- высота подъёма до 40 м;\n- работа на одном месте без перестановок;\n- монтаж каркасов, панелей и оборудования.",
    photos: [PHOTO.crane, PHOTO.site],
  },
  "gusenichnogo-krana": {
    priceFrom: "38000.00",
    minOrder: "смена 8 часов",
    works:
      "Подъём тяжёлых конструкций и работа на слабых грунтах.\n\n- грузоподъёмность до 100 т;\n- стрела и гуськи под схему монтажа;\n- перевозка тралом по частям.",
    photos: [PHOTO.crane, PHOTO.trailer],
  },
  "avtovyshki": {
    priceFrom: "14000.00",
    minOrder: "4 часа",
    works:
      "Работы на высоте: фасады, освещение, кровля, реклама.\n\n- высота подъёма 12–22 м;\n- поворот люльки для обхода препятствий;\n- работа с экипажем, допуск к высотным работам.",
    photos: [PHOTO.crane, PHOTO.repair],
  },
  // Дорожно-ремонтная (7)
  "avtogreydera": {
    priceFrom: "24000.00",
    minOrder: "смена 8 часов",
    works:
      "Профилирование основания и планировка больших площадей.\n\n- отвал 3,7–4,3 м с поворотом;\n- формирование продольного и поперечного уклона;\n- подготовка дороги и площадки под покрытие.",
    photos: [PHOTO.grading, PHOTO.site],
  },
  "asfaltoukladchika": {
    priceFrom: "35000.00",
    minOrder: "смена 8 часов",
    works:
      "Укладка асфальта и других битумных смесей.\n\n- ширина укладки 2,5–6 м;\n- уплотнение плитой и выравнивание слоя;\n- работа с самосвалами и катком в смене.",
    photos: [PHOTO.grading, PHOTO.haul],
  },
  "buldozera": {
    priceFrom: "20000.00",
    minOrder: "4 часа",
    works:
      "Снятие грунта, перемещение и грубая планировка.\n\n- отвал 3–5 м³;\n- рыхление мерзлого грунта;\n- расчистка площадки от мусора и растительности.",
    photos: [PHOTO.site, PHOTO.earthworks],
  },
  "gidromolota": {
    priceFrom: "16000.00",
    minOrder: "4 часа",
    works:
      "Разрушение бетона, железобетона и скальных пород.\n\n- молот на базе экскаватора 20–30 т;\n- дробление фундаментов и плит;\n- работа в стеснённых условиях.",
    photos: [PHOTO.demolition, PHOTO.repair],
  },
  "dorozhnoy-frezy": {
    priceFrom: "28000.00",
    minOrder: "смена 8 часов",
    works:
      "Снятие асфальтового покрытия и подготовка к укладке.\n\n- ширина фрезерования 0,5–2 м;\n- глубина 0,05–0,3 м;\n- ровная базовая поверхность под новый слой.",
    photos: [PHOTO.grading, PHOTO.haul],
  },
  "katka": {
    priceFrom: "12000.00",
    minOrder: "4 часа",
    works:
      "Послойное уплотнение грунта, щебня и асфальта.\n\n- гладкие, пневмо- и виброкатки;\n- уплотнение от 4 до 12 т;\n- работа в связке с грейдером и укладчиком.",
    photos: [PHOTO.grading, PHOTO.site],
    seoText:
      "Каток нужен на любом основании: без послойного уплотнения покрытие проседает через сезон. Подбираем по площади и материалу — виброкаток 8–12 т для асфальта, пневмокаток для связных грунтов, лёгкий каток для благоустройства.\n\nМинимальный заказ — 4 часа, при работе с самосвалами и грейдером ставка за смену ниже.",
  },
  "kompressora": {
    priceFrom: "6000.00",
    minOrder: "4 часа",
    works:
      "Отбойные работы и питание инструмента на объекте.\n\n- производительность 5–10 м³/мин;\n- питание двух-трёх молотков;\n- пескоструй и продувка.",
    photos: [PHOTO.repair, PHOTO.site],
  },
  // Строительная (5)
  "avtobetononasosa": {
    priceFrom: "36000.00",
    minOrder: "смена 8 часов",
    works:
      "Подача бетона на высоту и в труднодоступные места.\n\n- высота подачи до 40 м, вылет стрелы до 34 м;\n- подача без лотков и перестановок;\n- работа с бетоном заданной марки.",
    photos: [PHOTO.site, PHOTO.fleet],
  },
  "avtobetonosmesitelya": {
    priceFrom: "18000.00",
    minOrder: "4 часа",
    works:
      "Доставка и выгрузка готовой бетонной смеси.\n\n- объём барабана 6–9 м³;\n- сохранение подвижности в дороге;\n- выгрузка в опалубку или в бетононасос.",
    photos: [PHOTO.haul, PHOTO.site],
  },
  "vibropogruzhatelya": {
    priceFrom: "26000.00",
    minOrder: "смена 8 часов",
    works:
      "Забивка и извлечение свай, шпунта и металлических труб.\n\n- погружение вибрацией без ударных нагрузок;\n- работа рядом с существующими зданиями;\n- свая от 3 до 12 м.",
    photos: [PHOTO.crane, PHOTO.site],
  },
  "greyfera": {
    priceFrom: "22000.00",
    minOrder: "4 часа",
    works:
      "Разработка грунта грейфером из котлованов и траншей.\n\n- работа на глубине до 30 м;\n- выемка грунта под водой;\n- рыхление плотных слоёв.",
    photos: [PHOTO.earthworks, PHOTO.excavator],
  },
  "podemnika": {
    priceFrom: "15000.00",
    minOrder: "4 часа",
    works:
      "Подъём грузов и людей на высоту.\n\n- ножничные и коленчатые подъёмники;\n- рабочая высота 8–18 м;\n- работа внутри помещений и на улице.",
    photos: [PHOTO.repair, PHOTO.crane],
  },
  // Транспортная (5)
  "manipulyatora": {
    priceFrom: "16000.00",
    minOrder: "4 часа",
    works:
      "Перевозка грузов с погрузкой и разгрузкой без отдельного крана.\n\n- борт 6–12 т, вылет стрелы до 8 м;\n- контейнеры, бытовки, материалы;\n- работа в стеснённых дворах.",
    photos: [PHOTO.trailer, PHOTO.haul],
  },
  "dlinnomera": {
    priceFrom: "15000.00",
    minOrder: "4 часа",
    works:
      "Перевозка длинномерных грузов.\n\n- длина борта до 13,6 м;\n- трубы, металлопрокат, панели;\n- крепление груза по правилам перевозки.",
    photos: [PHOTO.trailer, PHOTO.haul],
  },
  "samosvala": {
    priceFrom: "14000.00",
    minOrder: "4 часа",
    works:
      "Вывоз грунта, песка, щебня и строительного мусора.\n\n- кузов 10, 20 и 30 т;\n- погрузка экскаватором в смене;\n- вывоз на полигон по договору.",
    photos: [PHOTO.haul, PHOTO.delivery],
    seoText:
      "Самосвал считаем по объёму и плечу вывоза: сколько рейсов, какая машина проходит по подъезду, есть ли ограничения по весу. Для узких дворов берём 10-тонник, для объёма — 20–30 т.\n\nВывоз грунта и мусора оформляем по договору с юрлицом: талоны на полигон, закрывающие документы, путевые листы.",
  },
  "nizkoramnoy-platformy": {
    priceFrom: "20000.00",
    minOrder: "смена 8 часов",
    works:
      "Доставка гусеничной и негабаритной техники.\n\n- платформа 20–40 т;\n- погрузка своим ходом или краном;\n- перевозка по Москве и области.",
    photos: [PHOTO.trailer, PHOTO.delivery],
  },
  "bortovoy-mashiny": {
    priceFrom: "13000.00",
    minOrder: "4 часа",
    works:
      "Перевозка стройматериалов и оборудования с открытым бортом.\n\n- борт 5–10 т, с манипулятором или без;\n- погрузка сбоку и сверху;\n- работа по городу и области.",
    photos: [PHOTO.trailer, PHOTO.documents],
  },
  // Коммунальная (4)
  "ilososa": {
    priceFrom: "15000.00",
    minOrder: "4 часа",
    works:
      "Прочистка колодцев и откачка стоков.\n\n- объём цистерны 6–10 м³;\n- гидродинамическая промывка сетей;\n- вывоз отходов на утилизацию.",
    photos: [PHOTO.haul, PHOTO.repair],
  },
  "polivomoechnoy-mashiny": {
    priceFrom: "12000.00",
    minOrder: "4 часа",
    works:
      "Пылеподавление и мойка покрытия на объекте.\n\n- цистерна 6–10 м³;\n- полив дорог и стройплощадки;\n- мойка колёс и асфальта после работ.",
    photos: [PHOTO.haul, PHOTO.site],
  },
  "vodovoza": {
    priceFrom: "11000.00",
    minOrder: "4 часа",
    works:
      "Подвоз технической воды на объект.\n\n- объём 5–10 м³;\n- заправка бассейнов и резервуаров;\n- работа без подключения к сети.",
    photos: [PHOTO.haul, PHOTO.delivery],
  },
  "vakuumnoy-mashiny": {
    priceFrom: "16000.00",
    minOrder: "4 часа",
    works:
      "Откачка и вывоз жидких отходов, ила и грунта из приямков.\n\n- вакуумная цистерна 6–12 м³;\n- работа в труднодоступных местах;\n- обслуживание септиков и отстойников.",
    photos: [PHOTO.haul, PHOTO.repair],
  },
  // Сваебойная (1)
  "svaeboynoy-ustanovki": {
    priceFrom: "45000.00",
    minOrder: "смена 8 часов",
    works:
      "Забивка свай под фундаменты и опоры.\n\n- сваи длиной до 12 м;\n- дизельный или гидравлический молот;\n- подбор установки по грунту и сечению сваи.",
    photos: [PHOTO.crane, PHOTO.delivery],
  },
};

// ДЕМО: описания и фото услуг — тексты из брифа главной (docs/specs/home.md §3.6).
const services = [
  {
    slug: "zemlyanye-raboty",
    title: "Земляные работы",
    description: "Разработка грунта, котлованы и траншеи, обратная засыпка. Экскаваторы от 1,5 до 20 т.",
    image: PHOTO.earthworks,
  },
  {
    slug: "vyvoz-grunta",
    title: "Вывоз грунта",
    description: "Самосвалы 10–30 т, погрузка экскаватором, утилизация по договору.",
    image: PHOTO.haul,
  },
  {
    slug: "demontazh",
    title: "Демонтаж",
    description: "Экскаваторы-разрушители, гидромолоты и грейферы; вывоз обломков.",
    image: PHOTO.demolition,
  },
  {
    slug: "planirovka-uchastka",
    title: "Планировка участка",
    description: "Планировщики и грейдеры, уплотнение катком, подготовка под благоустройство.",
    image: PHOTO.grading,
  },
  {
    slug: "perevozka-tehniki-tralom",
    title: "Перевозка техники тралом",
    description: "Низкорамные платформы для доставки техники на объект и между площадками.",
    image: PHOTO.trailer,
  },
];

const faqSeed: Array<{
  scope: "GLOBAL" | "CATEGORY";
  typeSlug?: string;
  question: string;
  answer: string;
  sortOrder: number;
}> = [
  // ГЛАВНАЯ: 11 частых вопросов (бриф главной §3.17).
  // ⚠️ Ответы про ГСМ, НДС, замену машины и работу с физлицами — проект решения:
  // подтвердить у заказчика до запуска сайта.
  {
    scope: "GLOBAL",
    question: "Какая минимальная смена?",
    answer: "Стандартная смена — 8 часов. Минимальный заказ — 4 часа; для тяжёлой техники условия уточняйте у менеджера.",
    sortOrder: 10,
  },
  {
    scope: "GLOBAL",
    question: "Кто оплачивает топливо?",
    answer: "ГСМ оплачивает заказчик, если в договоре не согласовано иное. Расход зависит от модели и режима работы.",
    sortOrder: 20,
  },
  {
    scope: "GLOBAL",
    question: "Можно ли арендовать технику без экипажа?",
    answer: "Да, часть техники сдаём без экипажа — при наличии у арендатора допуска и ответственности за эксплуатацию. Гусеничную и тяжёлую технику, как правило, сдаём только с машинистом.",
    sortOrder: 30,
  },
  {
    scope: "GLOBAL",
    question: "Как быстро подадите технику?",
    answer: "По Москве — от 4 часов при наличии свободной машины; в область — в зависимости от адреса и габаритов. Срочные заявки согласуем по телефону.",
    sortOrder: 40,
  },
  {
    scope: "GLOBAL",
    question: "Работаете ли вы с НДС?",
    answer: "Да, работаем с НДС и без — по схеме заказчика. Предоставляем счёт, УПД и акты.",
    sortOrder: 50,
  },
  {
    scope: "GLOBAL",
    question: "Какие документы получим?",
    answer: "Договор, счёт, УПД, акт выполненных работ и путевые листы. Для тендера — карточку предприятия и реквизиты.",
    sortOrder: 60,
  },
  {
    scope: "GLOBAL",
    question: "Что если техника сломается?",
    answer: "Заменим машину или пересчитаем смену. Простой по нашей вине не оплачивается.",
    sortOrder: 70,
  },
  {
    scope: "GLOBAL",
    question: "Можно ли заказать технику на неделю или месяц?",
    answer: "Да. На длительный срок ставка ниже — считаем индивидуально, заявку лучше оставить заранее.",
    sortOrder: 80,
  },
  {
    scope: "GLOBAL",
    question: "Доставляете ли в область?",
    answer: "Да, тралом или самоходом. Стоимость доставки зависит от адреса, габаритов и времени подачи.",
    sortOrder: 90,
  },
  {
    scope: "GLOBAL",
    question: "Работаете ли с физлицами?",
    answer: "Основные клиенты — юрлица и ИП: договор, закрывающие документы, оплата по счёту. Частные заказы рассматриваем по конкретной задаче.",
    sortOrder: 100,
  },
  {
    scope: "GLOBAL",
    question: "Участвуете ли в тендерах?",
    answer: "Да: 44-ФЗ, 223-ФЗ и коммерческие закупки. Готовим КП и документы в сроки заказчика.",
    sortOrder: 110,
  },
  {
    scope: "CATEGORY",
    typeSlug: "gusenichnogo-ekskavatora",
    question: "Какая минимальная смена?",
    answer: "Минимальный заказ — 4 часа, стандартная смена — 8 часов.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "gusenichnogo-ekskavatora",
    question: "Сдаёте ли технику без экипажа?",
    answer: "Гусеничные экскаваторы сдаются только с машинистом — так требует техника безопасности на объекте.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-ekskavatora",
    question: "Поместится ли мини-экскаватор на участок?",
    answer: "Ширина мини-экскаватора — от 1,4 м, он проходит в стандартные ворота и работает на ограниченной площади.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtokrana",
    question: "Как рассчитывается стоимость автокрана?",
    answer: "Стоимость зависит от грузоподъёмности, вылета стрелы и времени работы; доставка считается отдельно.",
    sortOrder: 10,
  },
  // Вопросы по популярным видам: 3–6 на посадочную (ТЗ §6, таблица «FAQ по виду техники»).
  {
    scope: "CATEGORY",
    typeSlug: "gusenichnogo-ekskavatora",
    question: "Нужен ли въезд для трала?",
    answer: "Да: трал с экскаватором 20 т занимает много места. Нужен подъезд шириной от 3,5 м и площадка для разгрузки.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "kolesnogo-ekskavatora",
    question: "Колёсный экскаватор приедет своим ходом?",
    answer: "Да, в пределах Москвы и ближнего Подмосковья машина приезжает своим ходом — трал не нужен.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "kolesnogo-ekskavatora",
    question: "Можно ли работать колёсным экскаватором на слабом грунте?",
    answer: "На слабых и переувлажнённых грунтах колёсная машина буксует — в этом случае подойдёт гусеничный экскаватор.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "kolesnogo-ekskavatora",
    question: "Какие ковши есть для колёсного экскаватора?",
    answer: "Ковши 0,6–1,0 м³, планировочный ковш и гидромолот. Навесное подбираем под задачу при оформлении заявки.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-ekskavatora",
    question: "Можно ли работать мини-экскаватором в помещении?",
    answer: "Да, при наличии вентиляции и ровного пола. Машина проходит в проём от 1,5 м.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-ekskavatora",
    question: "Сколько стоит доставка мини-экскаватора?",
    answer: "Доставка по Москве — от 3 500 ₽ в зависимости от адреса и времени подачи; по области считаем по километражу.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtokrana",
    question: "Что нужно, чтобы заказать автокран?",
    answer: "Вес и габариты груза, высота подъёма и вылет, адрес объекта. По этим данным подбираем кран и считаем смену.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtokrana",
    question: "Работает ли кран в выходные?",
    answer: "Да, по предварительной заявке. Смена в выходной считается по тому же тарифу, диспетчер подтверждает время подачи.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "samosvala",
    question: "Сколько рейсов делает самосвал за смену?",
    answer: "Зависит от плеча вывоза и объёма кузова: по городу обычно 6–10 рейсов за смену 8 часов.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "samosvala",
    question: "Куда вывозите грунт?",
    answer: "На лицензированный полигон по договору. Талоны и закрывающие документы передаём заказчику.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "samosvala",
    question: "Можно ли заказать самосвал без погрузки?",
    answer: "Да, если грунт уже подготовлен к погрузке. Если нужна погрузка, добавим экскаватор или погрузчик в ту же смену.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "katka",
    question: "Какой каток нужен под асфальт?",
    answer: "Для асфальта берут виброкаток 8–12 т: он даёт нужную плотность без разрушения щебня. Для благоустройства хватает лёгкого катка.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "katka",
    question: "Сколько квадратов уплотняет каток за смену?",
    answer: "Зависит от толщины слоя и площади. Ориентир — до 1 500 м² покрытия за смену при слое 10–15 см.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "katka",
    question: "Можно ли арендовать каток без машиниста?",
    answer: "Нет, каток передаём только с машинистом: нужен допуск и ответственность за работу на объекте.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-pogruzchika",
    question: "Какое навесное оборудование есть для мини-погрузчика?",
    answer: "Ковш, вилы, щётка и гидромолот. Навесное подбираем при заявке, замена на объекте занимает 10–15 минут.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-pogruzchika",
    question: "Можно ли взять мини-погрузчик без экипажа?",
    answer: "Да, при наличии у арендатора обученного оператора и допуска. Ответственность за эксплуатацию — на арендаторе.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "mini-pogruzchika",
    question: "Проедет ли мини-погрузчик в ворота 2 м?",
    answer: "Да, ширина машины 1,4–1,7 м. Для узких проёмов подберём модель покомпактнее.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtovyshki",
    question: "Нужен ли допуск для работы с автовышкой?",
    answer: "Работы в люльке выполняет оператор с допуском к высотным работам. Если своего нет — предоставим машиниста-оператора.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtovyshki",
    question: "Какая высота подъёма нужна для фасада?",
    answer: "Считайте высоту здания плюс 2 м запаса. Для девятиэтажного дома обычно достаточно вышки 22 м.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtovyshki",
    question: "Работает ли автовышка зимой?",
    answer: "Да, при отсутствии обледенения люльки и ветра выше допустимого. Решение принимает оператор на месте.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtobetononasosa",
    question: "Какая марка бетона подходит для бетононасоса?",
    answer: "Подаём бетон от М200 до М400 с осадкой конуса 16–22 см. Марку и подвижность согласуем до подачи машины.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtobetononasosa",
    question: "Сколько бетона подаёт насос за смену?",
    answer: "Ориентир — 80–120 м³ за смену в зависимости от высоты подачи и темпа подвоза смеси.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "avtobetononasosa",
    question: "Нужна ли площадка для бетононасоса?",
    answer: "Да: ровная площадка под опоры и подъезд для автобетоносмесителей. Точные габариты пришлём после выбора модели.",
    sortOrder: 30,
  },
  {
    scope: "CATEGORY",
    typeSlug: "ilososa",
    question: "Какой объём цистерны нужен для откачки колодца?",
    answer: "Для типового колодца хватает 6 м³, для отстойников и септиков берём 8–12 м³. Объём уточняем по заявке.",
    sortOrder: 10,
  },
  {
    scope: "CATEGORY",
    typeSlug: "ilososa",
    question: "Куда вывозите откачанные стоки?",
    answer: "На утилизацию по договору с принимающей организацией. Предоставляем документы об утилизации.",
    sortOrder: 20,
  },
  {
    scope: "CATEGORY",
    typeSlug: "ilososa",
    question: "Можно ли прочистить канализацию без откачки?",
    answer: "Да, гидродинамической промывкой под давлением. Если засор плотный, совмещаем промывку с откачкой.",
    sortOrder: 30,
  },
];

// ДЕМО-модели: 23 позиции по десяти популярным видам. Остальные виды — «цена по запросу».
const demoModels: Array<{
  typeSlug: string;
  brand: string;
  model: string;
  pricePerShift: string;
  pricePerHour: string;
  sortOrder: number;
  specs: Array<{ name: string; value: string }>;
}> = [
  {
    typeSlug: "gusenichnogo-ekskavatora",
    brand: "Hitachi",
    model: "ZX200-5G",
    pricePerShift: "28000.00",
    pricePerHour: "4000.00",
    sortOrder: 10,
    specs: [
      { name: "Масса, т", value: "20" },
      { name: "Мощность, л.с.", value: "163" },
      { name: "Глубина копания, м", value: "6,7" },
      { name: "Объём ковша, м³", value: "0,9" },
    ],
  },
  {
    typeSlug: "gusenichnogo-ekskavatora",
    brand: "JCB",
    model: "JS205",
    pricePerShift: "26000.00",
    pricePerHour: "3800.00",
    sortOrder: 20,
    specs: [
      { name: "Масса, т", value: "20,6" },
      { name: "Мощность, л.с.", value: "155" },
      { name: "Глубина копания, м", value: "6,6" },
      { name: "Объём ковша, м³", value: "1,0" },
    ],
  },
  {
    typeSlug: "mini-ekskavatora",
    brand: "JCB",
    model: "8018 CTS",
    pricePerShift: "14000.00",
    pricePerHour: "2200.00",
    sortOrder: 10,
    specs: [
      { name: "Масса, т", value: "1,8" },
      { name: "Ширина, м", value: "1,4" },
      { name: "Глубина копания, м", value: "2,4" },
      { name: "Объём ковша, м³", value: "0,05" },
    ],
  },
  {
    typeSlug: "mini-ekskavatora",
    brand: "Kubota",
    model: "KX016-4",
    pricePerShift: "13500.00",
    pricePerHour: "2100.00",
    sortOrder: 20,
    specs: [
      { name: "Масса, т", value: "1,6" },
      { name: "Ширина, м", value: "1,4" },
      { name: "Глубина копания, м", value: "2,3" },
      { name: "Объём ковша, м³", value: "0,04" },
    ],
  },
  {
    typeSlug: "gusenichnogo-ekskavatora",
    brand: "Komatsu",
    model: "PC210-8",
    pricePerShift: "27000.00",
    pricePerHour: "3900.00",
    sortOrder: 30,
    specs: [
      { name: "Масса, т", value: "21,4" },
      { name: "Мощность, л.с.", value: "165" },
      { name: "Глубина копания, м", value: "6,6" },
      { name: "Объём ковша, м³", value: "1,0" },
    ],
  },
  {
    typeSlug: "kolesnogo-ekskavatora",
    brand: "JCB",
    model: "JS175W",
    pricePerShift: "22500.00",
    pricePerHour: "3200.00",
    sortOrder: 10,
    specs: [
      { name: "Масса, т", value: "17,5" },
      { name: "Мощность, л.с.", value: "140" },
      { name: "Глубина копания, м", value: "5,9" },
      { name: "Объём ковша, м³", value: "0,8" },
    ],
  },
  {
    typeSlug: "kolesnogo-ekskavatora",
    brand: "Hitachi",
    model: "ZX170W-5B",
    pricePerShift: "23500.00",
    pricePerHour: "3300.00",
    sortOrder: 20,
    specs: [
      { name: "Масса, т", value: "17,2" },
      { name: "Мощность, л.с.", value: "142" },
      { name: "Глубина копания, м", value: "5,8" },
      { name: "Объём ковша, м³", value: "0,7" },
    ],
  },
  {
    typeSlug: "avtokrana",
    brand: "Ивановец",
    model: "КС-45717",
    pricePerShift: "19000.00",
    pricePerHour: "2700.00",
    sortOrder: 10,
    specs: [
      { name: "Грузоподъёмность, т", value: "25" },
      { name: "Вылет стрелы, м", value: "21,7" },
      { name: "Высота подъёма, м", value: "28" },
      { name: "База", value: "Урал 4320" },
    ],
  },
  {
    typeSlug: "avtokrana",
    brand: "Zoomlion",
    model: "ZTC250V",
    pricePerShift: "21000.00",
    pricePerHour: "2900.00",
    sortOrder: 20,
    specs: [
      { name: "Грузоподъёмность, т", value: "25" },
      { name: "Вылет стрелы, м", value: "33,5" },
      { name: "Высота подъёма, м", value: "42" },
      { name: "База", value: "4 × 2" },
    ],
  },
  {
    typeSlug: "avtokrana",
    brand: "XCMG",
    model: "QY25K5",
    pricePerShift: "20500.00",
    pricePerHour: "2850.00",
    sortOrder: 30,
    specs: [
      { name: "Грузоподъёмность, т", value: "25" },
      { name: "Вылет стрелы, м", value: "32" },
      { name: "Высота подъёма, м", value: "40" },
      { name: "База", value: "6 × 4" },
    ],
  },
  {
    typeSlug: "samosvala",
    brand: "Howo",
    model: "ZZ3407",
    pricePerShift: "14500.00",
    pricePerHour: "2100.00",
    sortOrder: 10,
    specs: [
      { name: "Грузоподъёмность, т", value: "20" },
      { name: "Объём кузова, м³", value: "12" },
      { name: "Привод", value: "6 × 4" },
    ],
  },
  {
    typeSlug: "samosvala",
    brand: "МАЗ",
    model: "5551",
    pricePerShift: "13500.00",
    pricePerHour: "2000.00",
    sortOrder: 20,
    specs: [
      { name: "Грузоподъёмность, т", value: "10" },
      { name: "Объём кузова, м³", value: "6" },
      { name: "Привод", value: "4 × 2" },
    ],
  },
  {
    typeSlug: "samosvala",
    brand: "Scania",
    model: "P400",
    pricePerShift: "17500.00",
    pricePerHour: "2500.00",
    sortOrder: 30,
    specs: [
      { name: "Грузоподъёмность, т", value: "30" },
      { name: "Объём кузова, м³", value: "20" },
      { name: "Привод", value: "8 × 4" },
    ],
  },
  {
    typeSlug: "katka",
    brand: "Dynapac",
    model: "CA2500D",
    pricePerShift: "12500.00",
    pricePerHour: "1800.00",
    sortOrder: 10,
    specs: [
      { name: "Масса, т", value: "10" },
      { name: "Ширина вальца, м", value: "2,1" },
      { name: "Тип", value: "Виброкаток" },
    ],
  },
  {
    typeSlug: "katka",
    brand: "Hamm",
    model: "HD+90",
    pricePerShift: "13000.00",
    pricePerHour: "1900.00",
    sortOrder: 20,
    specs: [
      { name: "Масса, т", value: "9" },
      { name: "Ширина вальца, м", value: "1,8" },
      { name: "Тип", value: "Тандемный" },
    ],
  },
  {
    typeSlug: "mini-pogruzchika",
    brand: "Bobcat",
    model: "S650",
    pricePerShift: "9500.00",
    pricePerHour: "1450.00",
    sortOrder: 10,
    specs: [
      { name: "Грузоподъёмность, кг", value: "900" },
      { name: "Ширина, м", value: "1,7" },
      { name: "Навесное", value: "Ковш, вилы, щётка" },
    ],
  },
  {
    typeSlug: "mini-pogruzchika",
    brand: "JCB",
    model: "190T",
    pricePerShift: "9000.00",
    pricePerHour: "1400.00",
    sortOrder: 20,
    specs: [
      { name: "Грузоподъёмность, кг", value: "700" },
      { name: "Ширина, м", value: "1,4" },
      { name: "Навесное", value: "Ковш, вилы" },
    ],
  },
  {
    typeSlug: "avtovyshki",
    brand: "ВИПО",
    model: "АГП-22",
    pricePerShift: "14500.00",
    pricePerHour: "2100.00",
    sortOrder: 10,
    specs: [
      { name: "Высота подъёма, м", value: "22" },
      { name: "Грузоподъёмность люльки, кг", value: "250" },
      { name: "База", value: "ГАЗ Next" },
    ],
  },
  {
    typeSlug: "avtovyshki",
    brand: "Genie",
    model: "Z-45/25",
    pricePerShift: "16500.00",
    pricePerHour: "2400.00",
    sortOrder: 20,
    specs: [
      { name: "Высота подъёма, м", value: "16" },
      { name: "Вылет, м", value: "7,6" },
      { name: "Привод", value: "Дизель" },
    ],
  },
  {
    typeSlug: "avtobetononasosa",
    brand: "Putzmeister",
    model: "M36-4",
    pricePerShift: "37000.00",
    pricePerHour: "4800.00",
    sortOrder: 10,
    specs: [
      { name: "Высота подачи, м", value: "36" },
      { name: "Вылет стрелы, м", value: "32" },
      { name: "Производительность, м³/ч", value: "120" },
    ],
  },
  {
    typeSlug: "avtobetononasosa",
    brand: "Zoomlion",
    model: "ZLJ5290",
    pricePerShift: "35000.00",
    pricePerHour: "4600.00",
    sortOrder: 20,
    specs: [
      { name: "Высота подачи, м", value: "38" },
      { name: "Вылет стрелы, м", value: "33" },
      { name: "Производительность, м³/ч", value: "110" },
    ],
  },
  {
    typeSlug: "ilososa",
    brand: "КО",
    model: "507АМ",
    pricePerShift: "15500.00",
    pricePerHour: "2300.00",
    sortOrder: 10,
    specs: [
      { name: "Объём цистерны, м³", value: "6" },
      { name: "Глубина очистки, м", value: "6" },
      { name: "База", value: "МАЗ 5340" },
    ],
  },
  {
    typeSlug: "ilososa",
    brand: "МАЗ",
    model: "5337",
    pricePerShift: "14500.00",
    pricePerHour: "2200.00",
    sortOrder: 20,
    specs: [
      { name: "Объём цистерны, м³", value: "8" },
      { name: "Глубина очистки, м", value: "8" },
      { name: "Насос", value: "Вакуумный" },
    ],
  },
];

const PRICE_UNIT_TEXT: Record<"SHIFT" | "HOUR" | "PER_METER", { title: string; short: string }> = {
  SHIFT: { title: "цена за смену", short: "смена 8 часов" },
  HOUR: { title: "цена за час", short: "оплата по часам" },
  PER_METER: { title: "цена за погонный метр", short: "оплата по метражу" },
};

/** ДЕМО-условия доставки: заменяются реальными тарифами через админку. */
const DEMO_DELIVERY_TERMS = "Тралом или своим ходом по Москве и области; стоимость доставки считаем по адресу.";

/** «26000.00» → «26 000 ₽» — только для ДЕМО-описаний в сиде. */
function formatDemoPrice(value: string): string {
  const whole = value.split(".")[0] ?? value;
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₽`;
}

async function main() {
  const newCatalogRoot = await prisma.category.findFirst({
    where: {
      parentId: null,
      slug: { in: ["uborka-snega", "kommunalnaya", "stroitelnaya", "perevozki", "podemnaya"] },
    },
    select: { slug: true },
  });
  if (newCatalogRoot) {
    throw new Error(
      `Сид остановлен: обнаружена новая структура каталога (корневой раздел ${newCatalogRoot.slug}). Старый seed восстановит устаревшие категории. Никакие данные не изменены.`,
    );
  }

  // 1. Город (create-if-missing: правки из админки не затираем)
  const city = await prisma.city.upsert({
    where: { slug: "moskva" },
    update: {},
    create: { slug: "moskva", name: "Москва", nameIn: "Москве", isDefault: true, sortOrder: 10 },
  });

  // 2. Настройки сайта — singleton. ДЕМО-контакты заменить реальными.
  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      phone: "+7 495 199-80-80",
      email: "info@example.ru", // ДЕМО
      workingHours: "Пн–Вс, 08:00–20:00",
      address: "Москва, адрес уточняется", // ДЕМО
      cityId: city.id,
    },
  });

  // 3. Разделы каталога
  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        slug: c.slug,
        title: c.title,
        h1: c.h1,
        shortDesc: c.shortDesc,
        description: c.description,
        colorTheme: c.colorTheme,
        image: c.image,
        seoTitle: c.seoTitle,
        seoDescription: c.seoDescription,
        seoText: c.seoText,
        sortOrder: c.sortOrder,
      },
    });

    // Настройки существующих категорий полностью принадлежат администратору.
    categoryIds.set(c.slug, row.id);
  }

  // 4. Виды техники (39): цена, мин. заказ, работы, фото и SEO-поля.
  //    ДЕМО-значения проставляются только в пустые поля — правки из админки не затираем.
  const typeIds = new Map<string, string>();
  for (const [index, t] of types.entries()) {
    const categoryId = categoryIds.get(t.categorySlug);
    if (!categoryId) throw new Error(`Неизвестный раздел: ${t.categorySlug}`);

    const detail = typeDetails[t.slug];
    const priceUnit = t.priceUnit ?? "SHIFT";
    const unitText = PRICE_UNIT_TEXT[priceUnit];

    const demoSeoTitle = `Аренда ${t.nameGenitive} в Москве — ${unitText.title} | СПЕЦТЕХРЕСУРС`;
    const demoSeoDescription = detail
      ? `Аренда ${t.nameGenitive} в Москве: от ${formatDemoPrice(detail.priceFrom)} ${unitText.short}, минимальный заказ — ${detail.minOrder}. Доставка по Москве и области, договор с юрлицами.`
      : null;

    const row = await prisma.category.upsert({
      where: { slug: t.slug },
      update: {
        parentId: categoryId,
        title: t.name,
        nameGenitive: t.nameGenitive,
        priceUnit,
        sortOrder: (index + 1) * 10,
      },
      create: {
        parentId: categoryId,
        slug: t.slug,
        title: t.name,
        nameGenitive: t.nameGenitive,
        priceUnit,
        sortOrder: (index + 1) * 10,
        priceFrom: detail?.priceFrom ?? null,
      },
    });

    if (detail) {
      const needsPatch =
        row.priceFrom === null ||
        !row.minOrder ||
        !row.worksPerformed ||
        !row.deliveryTerms ||
        row.gallery.length === 0 ||
        !row.seoTitle ||
        !row.seoDescription ||
        (Boolean(detail.seoText) && !row.seoText);

      if (needsPatch) {
        await prisma.category.update({
          where: { slug: t.slug },
          data: {
            priceFrom: row.priceFrom ?? detail.priceFrom,
            minOrder: row.minOrder ?? detail.minOrder,
            worksPerformed: row.worksPerformed ?? detail.works,
            deliveryTerms: row.deliveryTerms ?? DEMO_DELIVERY_TERMS,
            gallery: row.gallery.length ? row.gallery : detail.photos,
            seoTitle: row.seoTitle ?? demoSeoTitle,
            seoDescription: row.seoDescription ?? demoSeoDescription,
            seoText: row.seoText ?? detail.seoText ?? null,
          },
        });
      }
    }

    typeIds.set(t.slug, row.id);
  }

  // 5. Демо-модели и их характеристики (у характеристик нет натурального ключа — пересобираем)
  for (const m of demoModels) {
    const categoryId = typeIds.get(m.typeSlug);
    if (!categoryId) throw new Error(`Неизвестная категория: ${m.typeSlug}`);

    const demoPhotos = typeDetails[m.typeSlug]?.photos ?? [];
    const row = await prisma.product.upsert({
      where: { categoryId_brand_model: { categoryId, brand: m.brand, model: m.model } },
      update: { sortOrder: m.sortOrder },
      create: {
        categoryId,
        slug: modelSlug(m.brand, m.model),
        brand: m.brand,
        model: m.model,
        pricePerShift: m.pricePerShift,
        pricePerHour: m.pricePerHour,
        photos: demoPhotos,
        sortOrder: m.sortOrder,
      },
    });

    // Фото доклеиваем только пустым моделям: правки админки не перетираем.
    if (!row.photos.length && demoPhotos.length) {
      await prisma.product.update({ where: { id: row.id }, data: { photos: demoPhotos } });
    }

    await prisma.productSpec.deleteMany({ where: { productId: row.id } });
    await prisma.productSpec.createMany({
      data: m.specs.map((s, i) => ({
        productId: row.id,
        name: s.name,
        value: s.value,
        sortOrder: (i + 1) * 10,
      })),
    });
  }

  // 6. FAQ — сид обновляет ответы демо-вопросов и не дублирует их.
  //    Вопросы прошлых версий сида удаляем, чтобы на главной не оставался мусор.
  const legacyDemoQuestions = [
    "Как заказать технику?",
    "Работаете ли вы с юридическими лицами?",
    "Сколько часов длится минимальная смена?",
  ];
  await prisma.faqItem.deleteMany({
    where: { scope: "GLOBAL", question: { in: legacyDemoQuestions } },
  });

  for (const f of faqSeed) {
    const data = {
      scope: f.scope,
      categoryId: f.typeSlug ? (typeIds.get(f.typeSlug) ?? null) : null,
      question: f.question,
      answer: f.answer,
      sortOrder: f.sortOrder,
    };
    const exists = await prisma.faqItem.findFirst({
      where: { question: f.question, scope: f.scope },
    });

    if (exists) {
      await prisma.faqItem.update({ where: { id: exists.id }, data });
      continue;
    }

    await prisma.faqItem.create({ data });
  }

  const [reviewCount, thankLetterCount] = await Promise.all([
    prisma.review.count(),
    prisma.thankLetter.count(),
  ]);

  if (reviewCount === 0) {
    await prisma.review.createMany({ data: aboutReviewSeed });
  }

  if (thankLetterCount === 0) {
    await prisma.thankLetter.createMany({ data: aboutThankLetterSeed });
  }

  // 7. Услуги — теперь это страницы сайта, показываемые в блоке «Услуги» на главной.
  for (const [index, s] of services.entries()) {
    const row = await prisma.page.upsert({
      where: { slug: s.slug },
      update: { title: s.title, description: s.description, showOnHome: true, sortOrder: (index + 1) * 10 },
      create: {
        slug: s.slug,
        title: s.title,
        description: s.description,
        image: s.image,
        showOnHome: true,
        sortOrder: (index + 1) * 10,
      },
    });

    // ДЕМО-фото услуги ставим, только если админ ещё не загрузил своё.
    if (!row.image) {
      await prisma.page.update({ where: { slug: s.slug }, data: { image: s.image } });
    }
  }

  // 7.1. Страница «О компании» — постоянный раздел, контент правится в админке.
  //     Сид создаёт страницу один раз и не затирает правки: update пустой.
  await prisma.page.upsert({
    where: { slug: aboutPageSeed.slug },
    update: {},
    create: aboutPageSeed,
  });

  await prisma.page.upsert({
    where: { slug: contractPageSeed.slug },
    update: {},
    create: contractPageSeed,
  });

  // 8. Политика ПДн — ДЕМО-текст, заменить юридическим текстом заказчика
  const pageSlug = "politika-obrabotki-personalnyh-dannyh";
  await prisma.page.upsert({
    where: { slug: pageSlug },
    update: {},
    create: {
      slug: pageSlug,
      title: "Политика обработки персональных данных",
      content: [
        "> ДЕМО-текст. Заменить юридическим текстом заказчика до запуска сайта.",
        "",
        "## 1. Общие положения",
        "",
        "Настоящая политика определяет порядок обработки персональных данных пользователей сайта.",
        "",
        "## 2. Какие данные собираются",
        "",
        "Имя, телефон, адрес электронной почты и комментарий, которые пользователь указывает в формах.",
        "",
        "## 3. Цели обработки",
        "",
        "Обработка заявок на аренду техники и связь с пользователем по указанным контактам.",
      ].join("\n"),
    },
  });

  // Ранняя версия сида дублировала H1 внутри markdown — срезаем его, если он совпал с title.
  const existingPage = await prisma.page.findUnique({ where: { slug: pageSlug } });
  if (existingPage?.content.startsWith(`# ${existingPage.title}`)) {
    await prisma.page.update({
      where: { slug: pageSlug },
      data: { content: existingPage.content.replace(/^# .+\n{1,2}/, "") },
    });
  }

  // 9. Баннер главной (по макету): прежние баннеры удаляются, остаётся один.
  await prisma.banner.deleteMany({});
  await prisma.banner.create({
    data: {
      title: "Уборка и вывоз снега в Москве",
      content: [
        "## Уборка и вывоз снега **в Москве**",
        "",
        "для дворов, парковок и промышленных площадок",
        "",
        "[lead-button:Рассчитать уборку снега]",
      ].join("\n"),
      image: "/landing/images/hero/sneg-uborka.webp",
      sortOrder: 10,
      isPublished: true,
      onHome: true,
    },
  });

  // 10. Итог
  const [
    categoryCount,
    childCategoryCount,
    productCount,
    faqCount,
    pageCount,
    servicePageCount,
    categoryWithPhoto,
    bannerCount,
  ] = await Promise.all([
    prisma.category.count(),
    prisma.category.count({ where: { parentId: { not: null } } }),
    prisma.product.count(),
    prisma.faqItem.count(),
    prisma.page.count(),
    prisma.page.count({ where: { showOnHome: true } }),
    prisma.category.count({ where: { NOT: { gallery: { isEmpty: true } } } }),
    prisma.banner.count(),
  ]);

  console.log(
    `+ товаров: ${productCount}, FAQ: ${faqCount}, страниц: ${pageCount} (услуг ${servicePageCount}), ` +
      `категорий с фото: ${categoryWithPhoto}, баннеров: ${bannerCount}\n` +
      `Итого в БД: категорий ${categoryCount}, подкатегорий ${childCategoryCount}`,
  );
}

main()
  .catch((error) => {
    console.error("Сид упал:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
