<script setup lang="ts">
/**
 * «Клиенты и партнёры» — точная копия макета
 * `docs/STR_site_2_клиенты_Folder/STR_site_2_клиенты.ai`.
 *
 * Макет нельзя корректно пересобрать в свою сетку: `.ai` хранит текст кривыми
 * (имён фирм в файле нет — только контуры) и раскидан по трём PDF-слоям
 * (Layer 1 — заголовок и подзаголовок, Layer 2 copy — логотипы, Layer 4 — одна
 * подпись). Поэтому секция показывает **сам артворк**: макет отрендерен целиком
 * (`mutool draw -r 144` → `public/landing/images/clients/clients-mockup@2x.png`,
 * 3840×1428, то есть 2× от артборда 1920×714), и по построению совпадает с макетом.
 *
 * `mono` включает чёрно-белую подачу (`filter: grayscale`).
 *
 * Названия фирм накладываются хотспотами поверх логотипов: `title` — тултип при
 * наведении/фокусе, `aria-label` — доступное имя (как просил заказчик). Координаты
 * хотспотов — из `.ai` (артборд 1920×714); порядок имён принят построчно
 * слева-направо.
 */
export type ClientLogo = {
  name: string;
  src: string;
  width: number;
  height: number;
};

const props = withDefaults(
  defineProps<{
    clients: ClientLogo[];
    mono?: boolean;
    id?: string;
  }>(),
  { mono: false, id: "clients-wall" },
);

const MOCKUP = "/landing/images/clients/clients-mockup@2x.png";
const DESIGN_W = 1920;
const DESIGN_H = 714;

/** Границы логотипов из макета (артборд 1920×714): ряд 1 — y 337…433, ряд 2 — y 464…613. */
const boxes: [number, number, number, number][] = [
  [107, 337, 192, 96], [378, 337, 299, 96], [764, 337, 273, 96], [1117, 337, 311, 96], [1502, 337, 301, 96],
  [107, 464, 219, 149], [408, 464, 147, 149], [648, 464, 149, 149], [901, 464, 159, 149], [1146, 464, 308, 149],
];

const hotspots = computed(() => boxes.map(([x, y, w, h], index) => ({
  key: `${props.id}-${index}`,
  name: props.clients[index]?.name ?? "",
  style: {
    left: `${(x / DESIGN_W) * 100}%`,
    top: `${(y / DESIGN_H) * 100}%`,
    width: `${(w / DESIGN_W) * 100}%`,
    height: `${(h / DESIGN_H) * 100}%`,
  },
})));
</script>

<template>
  <section :aria-labelledby="`${id}-title`" class="bg-white">
    <h2 :id="`${id}-title`" class="sr-only">Клиенты и партнёры</h2>
    <div class="mx-auto max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]">
      <div class="relative">
        <img
          :src="MOCKUP"
          alt="Клиенты и партнёры — стена логотипов по макету: городское хозяйство, дорожные работы и капитальный ремонт"
          width="1920"
          height="714"
          loading="lazy"
          decoding="async"
          class="block h-auto w-full"
          :class="mono ? 'grayscale' : ''"
        >
        <ul class="absolute inset-0 m-0! list-none! p-0!">
          <li v-for="hotspot in hotspots" :key="hotspot.key" :style="hotspot.style" class="absolute">
            <span
              tabindex="0"
              role="img"
              :title="hotspot.name"
              :aria-label="hotspot.name"
              class="block h-full w-full rounded-card focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset"
            />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
