<script setup lang="ts">
const shell = "mx-auto max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]";
const heading = "m-0! text-[clamp(28px,3.8vw,56px)]! leading-[1.12]! font-medium! tracking-normal! normal-case! text-inherit! [overflow-wrap:anywhere]";
const copy = "m-0! max-w-[68ch] text-base! leading-[1.8]! text-inherit!";
const advantages = [
  "Собственный парк строительной спецтехники.",
  "Гибкие условия аренды и конкурентоспособные цены.",
  "Квалифицированные машинисты с практическим опытом.",
  "Профессиональный подбор техники с учётом специфики проекта.",
  "Оперативная замена оборудования в случае неисправности.",
  "Индивидуальный подход к решению нестандартных производственных задач.",
];
</script>

<template>
  <article id="page-o-kompanii" class="bg-[#f9fafc] font-sans text-carbon">
    <section aria-labelledby="about-title">
      <div :class="shell">
        <SectionKicker text="Спецтехресурс" />
        <h1 id="about-title" :class="heading">О компании</h1>
        <p class="mb-0! mt-8! max-w-4xl border-l-4 border-flame pl-5 text-[clamp(26px,3.2vw,48px)]! font-medium! leading-tight! text-carbon!">Ваша репутация — наш приоритет!</p>
        <div class="mt-10 grid! items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div class="space-y-6">
          <p :class="copy">ООО «СПЕЦТЕХРЕСУРС» — профессиональная компания, специализирующаяся на аренде строительной спецтехники и комплексном техническом обеспечении строительных объектов.</p>
          <p :class="copy">Мы предлагаем эффективные решения для реализации проектов различного масштаба и сложности, помогая заказчикам оптимизировать расходы, минимизировать простои и соблюдать сроки выполнения работ.</p>
          </div>
          <div class="relative min-w-0 pb-3 pr-3 md:pb-5 md:pr-5">
            <div aria-hidden="true" class="absolute bottom-0 right-0 h-3/4 w-3/4 bg-flame" />
            <img
              src="/landing/images/tech/park.webp"
              alt="Строительная спецтехника"
              width="960"
              height="720"
              decoding="async"
              class="relative block aspect-[4/3] w-full rounded-card object-cover"
            >
          </div>
        </div>
        <div class="mt-10 border-l-4 border-flame bg-white p-6 md:p-8">
          <p :class="[copy, 'max-w-[90ch]!']">Собственный парк компании включает колёсные и гусеничные экскаваторы, экскаваторы с удлинённой стрелой и грейферное оборудование. Вся техника регулярно проходит плановое техническое обслуживание и обязательную проверку перед отправкой на объект.</p>
        </div>
      </div>
    </section>

    <section class="bg-carbon text-white" aria-labelledby="about-advantages-title">
      <div :class="shell">
        <SectionKicker text="Преимущества" tone="dark" />
        <h2 id="about-advantages-title" :class="heading">Наши преимущества:</h2>
        <ul class="m-0! mt-10! grid! list-none! gap-x-10 gap-y-6 p-0! md:grid-cols-2">
          <li v-for="advantage in advantages" :key="advantage" class="flex items-start gap-4 border-t border-rail pt-5 text-lg! leading-relaxed!">
            <span aria-hidden="true" class="mt-2.5 block size-2.5 shrink-0 bg-flame" />
            <span>{{ advantage }}</span>
          </li>
        </ul>
        <p :class="[copy, 'mt-10!']">Мы ценим время наших клиентов, ответственно выполняем обязательства и выстраиваем долгосрочные партнёрские отношения.</p>
      </div>
    </section>

    <section aria-labelledby="about-base-title">
      <div :class="shell">
        <SectionKicker text="Ремонтная база" />
        <h2 id="about-base-title" :class="heading">Собственная ремонтно-техническая база</h2>
        <div class="mt-10 grid! gap-6 lg:grid-cols-2 lg:gap-12">
          <p :class="copy">Компания располагает собственной ремонтно-технической базой, оснащённой необходимым оборудованием, инструментами и запасными частями.</p>
          <p :class="copy">Квалифицированные специалисты обеспечивают диагностику, плановое техническое обслуживание и оперативный ремонт спецтехники, позволяя минимизировать риск простоев на строительных объектах.</p>
        </div>
        <div class="mt-8 grid! gap-5 sm:grid-cols-3">
          <img
            v-for="index in 3"
            :key="index"
            :src="`https://technika-stroy.ru/wp-content/uploads/2023/08/baza${index}-300x225.jpg`"
            :alt="`Ремонтно-техническая база, фото ${index}`"
            width="300"
            height="225"
            loading="lazy"
            decoding="async"
            class="block aspect-[4/3] w-full rounded-card object-cover"
          >
        </div>
        <p class="mb-0! mt-10! max-w-[65ch] border-t-2 border-flame pt-8 text-xl! font-medium! leading-relaxed! text-inherit!">Надёжность техники, профессионализм команды и ответственность за результат — основа работы ООО «СПЕЦТЕХРЕСУРС».</p>
      </div>
    </section>
  </article>
</template>
