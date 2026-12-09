<script setup lang="ts">
import type { CategoryCardDto, ProductListCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

const props = withDefaults(defineProps<{
  products: ProductListCardDto[];
  categories?: CategoryCardDto[];
  categorySlug?: string;
  categoryLabel?: string;
}>(), { categories: () => [], categorySlug: undefined, categoryLabel: undefined });

const PAGE_SIZE = 24;
const selected = ref("");
const limit = ref(PAGE_SIZE);
const failedImages = ref<Record<string, boolean>>({});

const tabs = computed(() => props.categories.map((category) => ({ slug: category.slug, title: category.title })));
const filteredProducts = computed(() => selected.value
  ? props.products.filter((product) => product.categorySlug === selected.value)
  : props.products);
const visibleProducts = computed(() => filteredProducts.value.slice(0, limit.value));
const hasMore = computed(() => filteredProducts.value.length > visibleProducts.value.length);

watch([selected, () => props.products], () => {
  limit.value = PAGE_SIZE;
});

const tabBase = "inline-flex! min-h-[53px] min-w-0 items-center justify-center rounded-[20px] border px-2 py-1 text-[clamp(14px,1.1vw,21.12px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none";
const tabActive = "border-flame bg-flame text-coal!";
const tabIdle = "border-transparent bg-[#E3E4E8] text-coal! hover:bg-[#D0D4DC]";

function priceLabel(product: ProductListCardDto) {
  const value = product.pricePerShift ?? product.pricePerHour;
  if (!value) return { label: "По запросу", aria: "Цена по запросу" };

  const short = product.pricePerShift ? "смена" : "час";
  const full = product.pricePerShift ? "смену" : "час";

  return {
    label: `от ${formatMoney(value)?.replaceAll("0", "O")} ₽/${short}`,
    aria: `от ${formatMoney(value)} рублей за ${full}`,
  };
}
</script>

<template>
  <div data-catalog-products>
    <div v-if="tabs.length" class="mb-[clamp(24px,2.35vw,45px)] grid! grid-cols-2 gap-[clamp(8px,1.29vw,24.75px)] md:grid-cols-3 lg:grid-cols-[repeat(var(--park-tabs),minmax(0,1fr))]" :style="{ '--park-tabs': tabs.length + 1 }" role="group" aria-label="Подразделы техники">
      <button type="button" :aria-pressed="selected === ''" :class="[tabBase, selected === '' ? tabActive : tabIdle]" @click="selected = ''">Вся техника</button>
      <button v-for="tab in tabs" :key="tab.slug" type="button" :aria-pressed="selected === tab.slug" :class="[tabBase, selected === tab.slug ? tabActive : tabIdle]" @click="selected = tab.slug">{{ tab.title }}</button>
    </div>

    <template v-if="visibleProducts.length">
      <div class="grid min-w-0 grid-cols-1 gap-x-[clamp(16px,1.477vw,28.36px)] gap-y-[clamp(16px,1.19vw,22.85px)] md:grid-cols-2 lg:grid-cols-3">
      <article v-for="product in visibleProducts" :key="product.id" class="flex min-w-0 flex-col overflow-hidden rounded-lg bg-white" data-park-card>
        <a :href="product.href" :aria-label="`${product.brand} ${product.model}`" class="block! aspect-[549/305] overflow-hidden bg-[#EDEFF5] p-[clamp(12px,1.04vw,20px)] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-black">
          <img v-if="product.photo && !failedImages[product.id]" :src="product.photo" :alt="`${product.brand} ${product.model}`" width="640" height="400" loading="lazy" decoding="async" class="h-full! w-full! object-contain" @error="failedImages[product.id] = true">
          <span v-else class="flex h-full items-center justify-center text-sm text-ash">Фото уточняется</span>
        </a>
        <div class="flex flex-1 flex-col bg-[#E3E4E8] px-[clamp(16px,1.56vw,30px)] py-4 text-coal">
          <h3 class="m-0! text-[clamp(20px,1.5625vw,30px)]! leading-tight! font-bold normal-case! tracking-normal! text-coal! [overflow-wrap:anywhere]"><a :href="product.href" class="inline-flex min-h-6 items-center text-coal! hover:underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{{ product.brand }} {{ product.model }}</a></h3>
          <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
            <p :aria-label="priceLabel(product).aria" class="m-0! min-w-0 text-[clamp(16px,1.581vw,30.35px)]! leading-tight! text-ash! [overflow-wrap:anywhere]">
              <span aria-hidden="true" class="block [font-family:var(--font-logo)] font-black italic">{{ priceLabel(product).label }}</span>
            </p>
            <a href="#zayavka" :data-category-slug="product.categorySlug ?? categorySlug" :data-category-label="product.categoryTitle ?? categoryLabel" :aria-label="`Заказать: ${product.brand} ${product.model}`" class="btn-skew ml-auto inline-flex! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-none bg-flame px-[50px] text-[clamp(14px,1.156vw,22.19px)]! leading-none text-carbon! no-underline! transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset motion-reduce:transition-none lg:h-[clamp(44px,2.758vw,52.95px)] [font-family:var(--font-logo)] font-black italic">Заказать</a>
          </div>
        </div>
      </article>
      </div>
      <div v-if="hasMore" class="mt-8 flex justify-center">
        <button type="button" class="btn-skew inline-flex min-h-12 items-center justify-center rounded-none bg-[#e6e6e8] px-[50px] text-base font-medium text-carbon transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none" data-catalog-more @click="limit += PAGE_SIZE">Показать ещё {{ filteredProducts.length - visibleProducts.length }}</button>
      </div>
    </template>

    <div v-else class="flex min-w-0 flex-col gap-5 rounded-card border border-rail bg-[#E3E4E8] p-6 text-coal sm:flex-row sm:gap-6 sm:p-8" data-catalog-empty>
      <svg aria-hidden="true" class="size-16 shrink-0 text-coal sm:size-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 7v6m0 4h.01" />
      </svg>
      <div class="min-w-0 flex-1">
        <div role="status">
          <h3 class="mt-0! mb-0! text-xl! leading-snug! font-bold text-coal! sm:text-2xl!">{{ selected ? "В этом подразделе пока нет техники" : "Нет техники в списке? Поможем решить вашу задачу" }}</h3>
          <p class="mt-3! mb-0! max-w-3xl text-base leading-relaxed text-coal">{{ selected ? "Выберите другой подраздел или посмотрите всю технику раздела. Либо расскажите о задаче — подберём подходящую машину." : "Сейчас в этой категории нет доступных моделей в каталоге. Но мы всё равно можем помочь: расскажите, какие работы нужно выполнить. Уточним наличие, обсудим вашу задачу и предложим возможные варианты решения." }}</p>
        </div>
        <div class="mt-6 flex flex-wrap items-center gap-4">
          <button v-if="selected" type="button" class="inline-flex min-h-11 items-center font-semibold text-ember-ink underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black" @click="selected = ''">Показать всю технику</button>
          <SiteButton href="#zayavka" :data-category-slug="categorySlug" :data-category-label="categoryLabel" class="w-full sm:w-auto motion-reduce:transition-none" with-arrow>
            Обсудить задачу
          </SiteButton>
        </div>
      </div>
    </div>
  </div>
</template>
