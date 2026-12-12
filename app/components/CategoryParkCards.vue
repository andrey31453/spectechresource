<script setup lang="ts">
import type { CategoryCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

defineProps<{ categories: CategoryCardDto[] }>();

const failedImages = ref<Record<string, boolean>>({});
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-x-[clamp(16px,1.477vw,28.36px)] gap-y-[clamp(16px,1.19vw,22.85px)] md:grid-cols-2 lg:grid-cols-3" data-category-cards>
    <article v-for="card in categories" :key="card.id" class="flex min-w-0 flex-col overflow-hidden rounded-lg bg-white shadow-[0_4px_14px_rgba(0,0,0,0.06)] transition-shadow duration-[250ms] ease-[ease] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] motion-reduce:transition-none" data-park-card>
      <a :href="card.href" :aria-label="card.title" class="block! aspect-[549/305] overflow-hidden bg-[#EDEFF5] p-[clamp(12px,1.04vw,20px)] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-black">
        <img v-if="card.image && !failedImages[card.id]" :src="card.image" :alt="card.title" width="640" height="400" loading="lazy" decoding="async" class="h-full! w-full! object-contain" @error="failedImages[card.id] = true">
        <span v-else class="flex h-full items-center justify-center text-sm text-ash">Фото уточняется</span>
      </a>
      <div class="flex flex-1 flex-col bg-[#E3E4E8] px-[clamp(16px,1.56vw,30px)] py-4">
        <h3 class="m-0! text-[clamp(20px,1.5625vw,30px)]! leading-tight! font-bold normal-case! tracking-normal! text-coal! [overflow-wrap:anywhere]"><a :href="card.href" class="inline-flex min-h-6 items-center text-coal! hover:underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{{ card.title }}</a></h3>
        <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <p :aria-label="card.priceFrom ? `от ${formatMoney(card.priceFrom)} рублей` : 'По запросу'" class="m-0! min-w-0 text-[clamp(16px,1.581vw,30.35px)]! leading-tight! text-ash! [overflow-wrap:anywhere]">
            <span aria-hidden="true" class="block [font-family:var(--font-logo)] font-black italic">{{ card.priceFrom ? `от ${formatMoney(card.priceFrom)} ₽` : 'По запросу' }}</span>
          </p>
          <a href="#zayavka" :data-category-slug="card.slug" :data-category-label="card.title" :aria-label="`Заказать: ${card.title}`" class="btn-skew ml-auto inline-flex! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-none bg-flame px-[50px] text-[clamp(14px,1.156vw,22.19px)]! leading-none text-carbon! no-underline! transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset motion-reduce:transition-none lg:h-[clamp(44px,2.758vw,52.95px)] [font-family:var(--font-logo)] font-black italic">Заказать</a>
        </div>
      </div>
    </article>
  </div>
</template>
