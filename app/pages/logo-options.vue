<script setup lang="ts">
definePageMeta({ layout: false });
useSeoMeta({ title: "Варианты логотипа — СПЕЦТЕХРЕСУРС", robots: "noindex, nofollow" });

const options = [
  { id: "a", title: "А · Бережная адаптация", image: "/brand/logo-a.webp", description: "Исходная техника и фирменное начертание. Убраны прозрачные поля, приглушена насыщенность. Металлические обводки сохранены: это обработка растра, а не перерисовка." },
  { id: "b", title: "Б · Современный промышленный", image: "/brand/logo-b.svg", description: "Векторный эскиз: силуэт экскаватора, плоская наклонная надпись и оранжевый акцент сайта. Шрифт пока системный Arial — не оригинальное начертание клиента." },
];
</script>

<template>
  <main class="min-h-screen bg-sand px-5 py-10 text-ink md:px-8">
    <div class="mx-auto max-w-site">
      <h1 class="text-3xl font-extrabold">Два направления логотипа</h1>
      <p class="mt-4 max-w-3xl">Эскизы для выбора клиентом. Действующий логотип сайта не изменён. Светлая подложка в обоих вариантах оставлена тёмной: надписи подготовлены для тёмной шапки.</p>
      <nav class="my-6 flex flex-wrap gap-3" aria-label="Варианты логотипа">
        <a v-for="option in options" :key="option.id" :href="`#logo-${option.id}`" class="inline-flex min-h-11 items-center rounded-field bg-ink px-4 py-2 text-snow no-underline hover:bg-panel focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">{{ option.title }}</a>
      </nav>
      <section v-for="option in options" :id="`logo-${option.id}`" :key="option.id" class="mb-12 scroll-mt-6">
        <h2 class="text-2xl font-bold">{{ option.title }}</h2>
        <p class="mt-3 mb-5 max-w-3xl">{{ option.description }}</p>
        <div class="grid gap-4 lg:grid-cols-2">
          <div class="rounded-card bg-night p-6 text-snow">
            <h3 class="mb-5 text-sm font-bold">На тёмном фоне · крупный размер</h3>
            <img :src="option.image" :alt="option.title" class="h-44 w-full object-contain md:h-56">
          </div>
          <div class="rounded-card border border-light bg-white p-6">
            <h3 class="mb-5 text-sm font-bold">На светлой странице · тёмная плашка</h3>
            <div class="flex h-44 items-center justify-center rounded-field bg-night p-4 md:h-56">
              <img :src="option.image" :alt="option.title" class="max-h-full w-full object-contain">
            </div>
          </div>
        </div>
        <div class="mt-4 rounded-card bg-night p-5 text-snow">
          <h3 class="mb-4 text-sm font-bold">Проверка уменьшения · ширина 180 px</h3>
          <img :src="option.image" :alt="`${option.title} в размере шапки`" class="h-auto w-[180px] max-w-full">
        </div>
        <a :href="option.image" download class="mt-4 inline-flex min-h-11 items-center font-bold underline focus-visible:outline-2 focus-visible:outline-offset-4">Скачать вариант {{ option.id.toUpperCase() }}</a>
      </section>
    </div>
  </main>
</template>