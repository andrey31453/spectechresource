<script setup lang="ts">
import type { CategoryDetailDto, SiteDto } from "~/types/catalog";
import { formatPrice, formatPriceFrom } from "~/utils/price";

const props = defineProps<{ category: CategoryDetailDto; site: SiteDto | null }>();

const title = computed(() => props.category.h1 || props.category.title);
</script>

<template>
  <article data-lead-page :data-category-slug="category.slug" :data-category-label="category.title">
    <PageBanner scope="category" :slug="category.slug" />

    <SiteBreadcrumbs :items="category.breadcrumbs.map((crumb) => ({ name: crumb.name, path: crumb.path }))" />

    <h1>{{ title }}</h1>
    <p v-if="category.shortDesc" class="lead">{{ category.shortDesc }}</p>

    <figure v-if="category.image" class="mt-6 max-w-3xl">
      <img :src="category.image" :alt="title" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full rounded-card object-cover">
    </figure>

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
      <p class="muted">Наличие конкретной модели уточняйте по телефону — парк обновляется.</p>
    </section>

    <TypePhotoGallery :photos="category.gallery" :label="category.title" />

    <CtaBlock
      v-if="site"
      :phone="site.phone"
      :title="`Нужна ${category.title.toLowerCase()}?`"
      :category-slug="category.slug"
      :category-label="category.title"
      text="Уточним наличие, рассчитаем смену и сроки подачи на объект."
    />

    <section class="section" style="margin-top: 24px">
      <h2>Цена и условия</h2>
      <ul>
        <li><strong>Стоимость:</strong> {{ formatPriceFrom(category.priceFrom, category.priceUnit) }}</li>
        <li v-if="category.minOrder"><strong>Минимальный заказ:</strong> {{ category.minOrder }}</li>
        <li v-if="category.deliveryTerms"><strong>Доставка:</strong> {{ category.deliveryTerms }}</li>
        <li v-if="category.deliveryPrice"><strong>Доставка отдельно:</strong> {{ formatPrice(category.deliveryPrice) }}</li>
        <li>
          <strong>Экипаж:</strong>
          {{ category.crewAvailable ? "с машинистом" : "без экипажа" }}
          <template v-if="category.withoutCrewAvailable && category.crewAvailable"> или без экипажа</template>
        </li>
      </ul>
    </section>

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

    <p v-if="site" class="muted" style="margin-top: 16px">{{ site.priceDisclaimer }}</p>
  </article>
</template>
