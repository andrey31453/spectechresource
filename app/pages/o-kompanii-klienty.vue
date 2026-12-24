<script setup lang="ts">
definePageMeta({ layout: false });
useSeoMeta({ title: "Клиенты и партнёры — варианты · СПЕЦТЕХРЕСУРС", robots: "noindex, nofollow" });

type ClientLogo = { name: string; src: string; width: number; height: number };

/**
 * Страница сравнения вариантов раздела «Клиенты и партнёры» страницы `/o-kompanii`
 * (протокол вариантов — `docs/specs/visual.md` §4). Данные у всех вариантов общие.
 * Вариант B — воспроизведение макета `docs/STR_site_2_клиенты_Folder/STR_site_2_клиенты.ai`,
 * вариант C — он же в чёрно-белой подаче. Выбор делает человек; после выбора лишние
 * варианты удаляются вместе с этой страницей.
 */
const clients: ClientLogo[] = [
  { name: "АО «ОЭК»", src: "/landing/images/clients/01-oek.webp", width: 221, height: 78 },
  { name: "ГУП «Мосводосток»", src: "/landing/images/clients/02-mosvodostok.webp", width: 225, height: 62 },
  { name: "АНО «ОЭК Стройтрест»", src: "/landing/images/clients/03-oek-stroytrest.webp", width: 212, height: 76 },
  { name: "АНО «МВС Стройтрест»", src: "/landing/images/clients/04-mvs-stroytrest.webp", width: 168, height: 57 },
  { name: "Префектура СВАО", src: "/landing/images/clients/08-prefektura-svao.webp", width: 129, height: 104 },
  { name: "Префектура ЮАО", src: "/landing/images/clients/09-prefektura-uao.webp", width: 101, height: 100 },
  { name: "ГБУ «Автомобильные дороги»", src: "/landing/images/clients/05-avtomobilnye-dorogi.webp", width: 226, height: 52 },
  { name: "АО «Мослифт»", src: "/landing/images/clients/06-moslift.webp", width: 226, height: 71 },
  { name: "ГУП «Москоллектор»", src: "/landing/images/clients/07-moskollektor.webp", width: 226, height: 48 },
  { name: "ООО «Интех»", src: "/landing/images/clients/10-inteh.webp", width: 182, height: 44 },
];

const variants = [
  { id: "klienty-a", title: "А · Текущая сетка", note: "Карточки в рамке: логотип и название подписью. Действующий вид страницы «О компании»." },
  { id: "klienty-b", title: "Б · Макет, цветной", note: "Точная копия макета .ai: два ряда логотипов, названия — во всплывающей подсказке при наведении." },
  { id: "klienty-c", title: "В · Макет, чёрно-белый", note: "Тот же макет без цвета — нейтрально и строго." },
];
</script>

<template>
  <main class="min-h-screen bg-white font-sans text-carbon">
    <div class="mx-auto max-w-site px-6 py-10 md:px-12">
      <h1 class="m-0 text-[clamp(26px,3vw,40px)] leading-tight font-medium">Клиенты и партнёры — варианты оформления</h1>
      <p class="mt-4 max-w-[70ch] text-base leading-relaxed">Три версии одного раздела страницы «О компании». Данные и логотипы общие. Выберите вариант — лишние удалю.</p>
      <nav class="mt-6 mb-10 flex flex-wrap gap-3" aria-label="Варианты раздела">
        <a
          v-for="variant in variants"
          :key="variant.id"
          :href="`#${variant.id}`"
          class="inline-flex min-h-11 items-center rounded-field bg-carbon px-4 py-2 text-white no-underline hover:bg-coal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-carbon"
        >{{ variant.title }}</a>
      </nav>
    </div>

    <div class="border-t border-rail">
      <div class="mx-auto max-w-site px-6 pt-10 md:px-12">
        <h2 class="m-0 text-2xl font-bold">Вариант А · Текущая сетка</h2>
        <p class="mt-2 mb-0 text-sm text-ash">На что смотреть: привычный вид — карточка с логотипом и названием.</p>
      </div>
      <div id="klienty-a" class="scroll-mt-6">
        <section class="bg-white" aria-labelledby="klienty-a-title">
          <div class="mx-auto max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]">
            <h3 id="klienty-a-title" class="m-0! text-[clamp(28px,3.06vw,58.66px)]! leading-[1.1]! font-medium! text-carbon!">Клиенты и партнёры</h3>
            <p class="m-0! mt-8! max-w-[68ch] text-base! leading-[1.8]! text-carbon!">Компании и организации, которые выбирают нашу технику для своих проектов.</p>
            <ul class="m-0! mt-10! grid! list-none! grid-cols-2 gap-4 p-0! sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
              <li v-for="client in clients" :key="client.src">
                <figure class="m-0! flex h-full flex-col items-center justify-between gap-4 rounded-card border border-rail bg-[#f9fafc] p-5 transition-colors hover:border-flame">
                  <span class="flex h-16 w-full items-center justify-center">
                    <img :src="client.src" :alt="client.name" :width="client.width" :height="client.height" loading="lazy" decoding="async" class="max-h-16 w-auto max-w-full object-contain">
                  </span>
                  <figcaption class="text-center text-sm! leading-snug! font-bold! text-carbon!">{{ client.name }}</figcaption>
                </figure>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>

    <div class="border-t border-rail">
      <div class="mx-auto max-w-site px-6 pt-10 md:px-12">
        <h2 class="m-0 text-2xl font-bold">Вариант Б · Макет, цветной</h2>
        <p class="mt-2 mb-0 text-sm text-ash">На что смотреть: точная копия макета «.ai»; названия фирм — во всплывающей подсказке при наведении.</p>
      </div>
      <div id="klienty-b" class="scroll-mt-6">
        <ClientsWall id="klienty-b" :clients="clients" />
      </div>
    </div>

    <div class="border-t border-rail">
      <div class="mx-auto max-w-site px-6 pt-10 md:px-12">
        <h2 class="m-0 text-2xl font-bold">Вариант В · Макет, чёрно-белый</h2>
        <p class="mt-2 mb-0 text-sm text-ash">На что смотреть: та же стена логотипов без цвета — нейтрально и строго.</p>
      </div>
      <div id="klienty-c" class="scroll-mt-6">
        <ClientsWall id="klienty-c" :clients="clients" mono />
      </div>
    </div>
  </main>
</template>
