<script setup lang="ts">
import type { CategoryDetailDto, SiteDto } from "~/types/catalog";
import { formatPriceFrom } from "~/utils/price";

const props = defineProps<{ category: CategoryDetailDto; site: SiteDto | null }>();

const title = computed(() => props.category.h1 || props.category.title);
</script>

<template>
  <article class="text-coal [&_h1]:text-coal [&_h2]:text-coal" data-lead-page data-category-page :data-category-slug="category.slug" :data-category-label="category.title">
    <PageBanner scope="category" :slug="category.slug" />

    <SiteBreadcrumbs :items="category.breadcrumbs.map((crumb) => ({ name: crumb.name, path: crumb.path }))" />

    <h1>{{ title }}</h1>
    <div v-if="category.image || category.shortDesc" class="mt-6 grid items-start gap-6 lg:gap-10" :class="category.image && category.shortDesc ? 'md:grid-cols-2' : ''" data-category-intro>
      <figure v-if="category.image" class="m-0 min-w-0 max-w-3xl rounded-card bg-[#EDEFF5]">
        <img :src="category.image" :alt="title" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full rounded-card object-contain">
      </figure>
      <p v-if="category.shortDesc" class="m-0! min-w-0 text-lg leading-relaxed text-coal [overflow-wrap:anywhere]">{{ category.shortDesc }}</p>
    </div>

    <ServiceDescription v-if="category.descriptionTopHtml" :html="category.descriptionTopHtml" class="mt-8" data-description-top />

    <section v-if="category.children.length" class="section" data-category-children>
      <h2>Подкатегории</h2>
      <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="child in category.children" :key="child.id">
          <NuxtLink :to="child.href" class="card">
            <span class="card__title">{{ child.title }}</span>
            <span class="card__meta">{{ formatPriceFrom(child.priceFrom, child.priceUnit) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="section" data-category-products>
      <h2>Техника этой категории</h2>
      <CatalogModelsGrid :products="category.products" wide :category-slug="category.slug" :category-label="category.title" />
    </section>

    <TypePhotoGallery :photos="category.gallery" :label="category.title" />

    <CtaBlock
      v-if="site"
      oil
      :phone="site.phone"
      :title="`Нужна ${category.title.toLowerCase()}?`"
      :category-slug="category.slug"
      :category-label="category.title"
      text="Уточним наличие, рассчитаем смену и сроки подачи на объект."
    />

    <div v-if="category.seoTextHtml" class="section [overflow-wrap:anywhere]" data-description-bottom v-html="category.seoTextHtml" />

    <section v-if="category.worksPerformedHtml" class="section">
      <h2>Какие работы выполняем</h2>
      <div v-html="category.worksPerformedHtml" />
    </section>

    <section v-if="category.related.length" class="section">
      <h2>Похожая техника</h2>
      <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="item in category.related" :key="item.id">
          <NuxtLink :to="item.href" class="card">
            <span class="card__title">{{ item.title }}</span>
            <span class="card__meta">{{ formatPriceFrom(item.priceFrom, item.priceUnit) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="category.faq.length" class="section">
      <h2>Вопросы и ответы</h2>
      <FaqList :items="category.faq" />
    </section>

  </article>
</template>
