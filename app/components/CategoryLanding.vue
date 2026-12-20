<script setup lang="ts">
import type { CategoryDetailDto, SiteDto } from "~/types/catalog";
import { formatPriceFrom } from "~/utils/price";

const props = defineProps<{ category: CategoryDetailDto; site: SiteDto | null }>();

const title = computed(() => props.category.h1 || props.category.title);

/** Полосы страницы повторяют ритм главной: полноэкранные секции, внутри — shell,
 *  над каждым заголовком — SectionKicker с жёлтой скошенной полосой до края страницы. */
const shell = "mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]";
const heading =
  "m-0! max-w-5xl text-[clamp(28px,3.8vw,64px)]! leading-[1.08]! font-medium! tracking-normal! normal-case! [overflow-wrap:anywhere]";

/** Кикер интро — родительский раздел каталога; у корневой категории — «Каталог». */
const introKicker = computed(() => {
  const crumbs = props.category.breadcrumbs;
  return crumbs.length >= 3 ? crumbs[crumbs.length - 2]?.name ?? "Каталог" : "Каталог";
});

/** Проза полосы описания: markdown-части с крупным первым «h2», как у остальных полос. */
const proseHeading =
  "max-w-3xl text-base leading-relaxed text-ink2 [overflow-wrap:anywhere] [&_h2]:mt-0! [&_h2]:mb-6 [&_h2]:text-[clamp(28px,3.8vw,64px)]! [&_h2]:leading-[1.08]! [&_h2]:font-medium! [&_h2]:tracking-normal! [&_h2]:normal-case! [&_h2:first-child]:mt-0 [&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-ink [&_p]:mb-5 [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-5 [&_li]:pl-1 [&_li::marker]:text-ember-ink [&_strong]:font-semibold [&_strong]:text-ink [&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-ember-ink [&_blockquote]:bg-white [&_blockquote]:p-6";

const ctaButton =
  "btn-skew inline-flex! min-h-11! max-w-full items-center justify-center gap-3 rounded-none bg-flame px-[50px] py-3 text-center text-[clamp(13px,0.95vw,16px)]! leading-snug! font-black! italic text-carbon! no-underline! [font-family:var(--font-logo)] transition-none! hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none!";
const ctaPhone =
  "inline-flex min-h-11 items-center gap-2 border-b-2 border-flame text-base font-bold text-white no-underline! [font-family:var(--font-logo)] hover:border-flame2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame motion-reduce:transition-none";

/**
 * Фон светлых полос по правилу заказчика: полоса белая по умолчанию, а `canvas`
 * ставится только между двумя белыми, чтобы соседние белые блоки не сливались.
 * Полосы чередуются внутри непрерывного светлого ряда; тёмная контактная полоса
 * ряд разрывает. Ряды зависят от наличия блоков (подкатегории, галерея, SEO-текст,
 * работы, похожая техника), поэтому цвет считается от реального состава страницы.
 */
const lightBand = (run: string[], key: string) =>
  run.indexOf(key) % 2 === 1 ? "bg-canvas" : "bg-white";

const introRun = computed(() => {
  const bands = ["intro"];
  if (props.category.children.length) bands.push("children");
  bands.push("products");
  if (props.category.gallery.length) bands.push("gallery");
  if (props.category.seoTextParts.length) bands.push("desc");
  return bands;
});

const tailRun = computed(() => {
  const bands: string[] = [];
  if (props.category.worksPerformedParts.length) bands.push("works");
  if (props.category.related.length) bands.push("related");
  return bands;
});

/** FAQ — последняя светлая полоса: `canvas`, только если перед ней белая полоса. */
const faqTone = computed<"light" | "canvas">(() =>
  tailRun.value.length > 0 && (tailRun.value.length - 1) % 2 === 0 ? "canvas" : "light",
);
</script>

<template>
  <article class="text-coal" data-lead-page data-category-page :data-category-slug="category.slug" :data-category-label="category.title">
    <PageBanner scope="category" :slug="category.slug" />

    <section :class="lightBand(introRun, 'intro')">
      <div :class="shell">
        <div class="mb-8 text-ash [&_a]:text-ash [&_a:hover]:text-carbon">
          <SiteBreadcrumbs :items="category.breadcrumbs.map((crumb) => ({ name: crumb.name, path: crumb.path }))" />
        </div>
        <SectionKicker :text="introKicker" />
        <h1 :class="heading">{{ title }}</h1>
        <div v-if="category.image || category.shortDesc" class="mt-8 grid items-start gap-6 lg:gap-10" :class="category.image && category.shortDesc ? 'md:grid-cols-2' : ''" data-category-intro>
          <figure v-if="category.image" class="m-0 min-w-0 max-w-3xl rounded-card bg-[#EDEFF5]">
            <img :src="category.image" :alt="title" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full rounded-card object-contain">
          </figure>
          <p v-if="category.shortDesc" class="m-0! min-w-0 text-lg leading-relaxed text-coal [overflow-wrap:anywhere]">{{ category.shortDesc }}</p>
        </div>
        <ServiceDescription v-if="category.descriptionTopParts.length" :parts="category.descriptionTopParts" class="mt-10" data-description-top />
      </div>
    </section>

    <section v-if="category.children.length" :class="lightBand(introRun, 'children')" data-category-children>
      <div :class="shell">
        <SectionKicker text="Подкатегории" />
        <h2 :class="heading">Подкатегории</h2>
        <div class="mt-10">
          <CategoryParkCards :categories="category.children" />
        </div>
      </div>
    </section>

    <section :class="lightBand(introRun, 'products')" data-category-products>
      <div :class="shell">
        <SectionKicker text="Техника" />
        <h2 :class="heading">Техника этой категории</h2>
        <div class="mt-10">
          <CatalogModelsGrid :products="category.products" :categories="category.children" :category-slug="category.slug" :category-label="category.title" />
        </div>
      </div>
    </section>

    <section v-if="category.gallery.length" :class="lightBand(introRun, 'gallery')">
      <div :class="shell">
        <TypePhotoGallery :photos="category.gallery" :label="category.title" kicker="Галерея" class="mb-0!" />
      </div>
    </section>

    <section v-if="category.seoTextParts.length" :class="['overflow-x-clip', lightBand(introRun, 'desc')]" data-description-bottom>
      <div :class="shell">
        <SectionKicker text="Описание" />
        <ServiceDescription :parts="category.seoTextParts" :html-class="proseHeading" />
      </div>
    </section>

    <section v-if="site" class="bg-carbon text-white">
      <div :class="shell">
        <SectionKicker text="Свяжитесь с нами" tone="dark" />
        <h2 :class="heading">Нужна {{ category.title.toLowerCase() }}?</h2>
        <p class="mt-6 mb-0 max-w-2xl text-base leading-relaxed text-white">
          Уточним наличие, рассчитаем смену и сроки подачи на объект.
        </p>
        <div class="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <a href="#zayavka" :data-category-slug="category.slug" :data-category-label="category.title" :class="ctaButton">Оставить заявку</a>
          <a :href="telHref(site.phone)" :class="ctaPhone">
            <SiteIcon name="phone" class="h-4 w-4" />
            {{ site.phone }}
          </a>
        </div>
      </div>
    </section>

    <section v-if="category.worksPerformedParts.length" :class="lightBand(tailRun, 'works')">
      <div :class="shell">
        <SectionKicker text="Работы" />
        <h2 :class="heading">Какие работы выполняем</h2>
        <div class="mt-10">
          <ServiceDescription :parts="category.worksPerformedParts" />
        </div>
      </div>
    </section>

    <section v-if="category.related.length" :class="lightBand(tailRun, 'related')">
      <div :class="shell">
        <SectionKicker text="Похожая техника" />
        <h2 :class="heading">Похожая техника</h2>
        <ul class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="item in category.related" :key="item.id">
            <NuxtLink :to="item.href" class="flex h-full min-h-24 flex-col justify-center rounded-card border border-[#E3E4E8] bg-white p-5 no-underline! transition-colors hover:border-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon motion-reduce:transition-none">
              <span class="font-semibold text-coal">{{ item.title }}</span>
              <span class="mt-2 text-sm text-ash">{{ formatPriceFrom(item.priceFrom, item.priceUnit) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <FaqSection v-if="category.faq.length" :items="category.faq" title="Вопросы и ответы" kicker="Вопросы" schema-key="category-faq" :tone="faqTone" />

  </article>
</template>
