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
type ClientLogo = { name: string; src: string; width: number; height: number };

/** Первый ряд — 5 логотипов, второй — 6; порядок задан заказчиком. */
const clientsRow1: ClientLogo[] = [
  { name: "Объединённая энергетическая компания", src: "/images/clients/01-obedinennaya-energeticheskaya-kompaniya.png", width: 204, height: 78 },
  { name: "ОЭК Стройтрест", src: "/images/clients/02-oek-stroytrest.png", width: 310, height: 70 },
  { name: "Мослифт", src: "/images/clients/03-moslift.png", width: 285, height: 78 },
  { name: "Энергосервис", src: "/images/clients/04-energoservis.png", width: 318, height: 81 },
  { name: "Автомобильные дороги", src: "/images/clients/05-avtomobilnye-dorogi.png", width: 291, height: 98 },
];
const clientsRow2: ClientLogo[] = [
  { name: "Москоллектор", src: "/images/clients/06-moskollektor.png", width: 224, height: 133 },
  { name: "Мосводосток", src: "/images/clients/07-mosvodostok.png", width: 172, height: 152 },
  { name: "МВСС", src: "/images/clients/08-mvss.png", width: 178, height: 152 },
  { name: "Префектура СВАО", src: "/images/clients/09-prefektura-svao.png", width: 176, height: 131 },
  { name: "Префектура ЮАО", src: "/images/clients/10-prefektura-yuao.png", width: 309, height: 133 },
  { name: "Интех", src: "/images/clients/11-inteh.png", width: 239, height: 99 },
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
          <div class="flex flex-col gap-5">
            <p :class="copy">«Спецтехресурс» предоставляет собственную спецтехнику для строительства, капитального ремонта и эксплуатации городской инфраструктуры. Наш основной сегмент — проекты Комплекса городского хозяйства Москвы, где наша техника применяется на объектах городских служб, эксплуатирующих организаций и генеральных подрядчиков.</p>
            <p :class="copy">Пассажирские перевозки и вывоз отходов. Компания имеет лицензии на перевозку пассажиров автобусами и вывоз отходов. Организуем перевозку рабочих бригад на строительные объекты и площадки капитального ремонта. Вывоз отходов выполняем в пределах видов работ и классов отходов, указанных в лицензии.</p>
            <p :class="copy">Работаем на строительных и восстановительных объектах в новых регионах и открыты к проектам в других регионах и отраслях.</p>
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
          <p :class="[copy, 'max-w-[90ch]!']">В собственном парке компании — землеройная, подъёмная, коммунальная и грузовая техника, а также пассажирские автобусы. Мы обеспечиваем техникой работы по технологическому присоединению к электросетям, прокладке кабельных линий, устройству городского освещения и архитектурно-художественной подсветки. Другие направления — очистка коллекторов и решёток, капитальный ремонт школ, поликлиник и многоквартирных домов, монтаж городских декоративных конструкций, благоустройство, уборка и вывоз снега.</p>
        </div>
      </div>
    </section>

    <DocumentsSection />

    <section class="bg-carbon text-white" aria-labelledby="about-advantages-title">
      <div :class="[shell, 'grid! gap-10 lg:grid-cols-2']">
        <div>
          <SectionKicker text="Преимущества" tone="dark" />
          <h2 id="about-advantages-title" :class="heading">Наши преимущества:</h2>
          <p :class="[copy, 'mt-6!']">Мы ценим время наших клиентов, ответственно выполняем обязательства и выстраиваем долгосрочные партнёрские отношения.</p>
        </div>
        <div>
          <ul class="m-0! list-none space-y-4 p-0!">
            <li v-for="advantage in advantages" :key="advantage" class="border-l-4 border-flame pl-5 text-base leading-relaxed">{{ advantage }}</li>
          </ul>
        </div>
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

    <section class="bg-canvas" aria-labelledby="about-clients-title">
      <div :class="shell">
        <SectionKicker text="Клиенты" />
        <h2 id="about-clients-title" :class="heading">Клиенты и партнёры</h2>
        <p :class="[copy, 'mt-8!']">Городское хозяйство, дорожные работы и капитальный ремонт</p>
        <div class="mt-10 border-y-2 border-flame">
          <ul class="m-0! grid list-none! grid-cols-2 p-0! sm:grid-cols-3 lg:grid-cols-5">
            <li
              v-for="client in clientsRow1"
              :key="client.src"
              class="flex min-h-[104px] items-center justify-center px-3 py-5 sm:min-h-[124px] sm:px-5 lg:min-h-[148px] lg:px-6"
            >
              <img :src="client.src" :alt="client.name" :width="client.width" :height="client.height" loading="lazy" decoding="async" class="max-h-[64px] w-auto max-w-full object-contain sm:max-h-[80px] lg:max-h-[96px]">
            </li>
          </ul>
          <ul class="m-0! grid list-none! grid-cols-2 border-t-2 border-flame p-0! sm:grid-cols-3 lg:grid-cols-6">
            <li
              v-for="client in clientsRow2"
              :key="client.src"
              class="flex min-h-[104px] items-center justify-center px-3 py-5 sm:min-h-[124px] sm:px-5 lg:min-h-[148px] lg:px-6"
            >
              <img :src="client.src" :alt="client.name" :width="client.width" :height="client.height" loading="lazy" decoding="async" class="max-h-[64px] w-auto max-w-full object-contain sm:max-h-[80px] lg:max-h-[96px]">
            </li>
          </ul>
        </div>
        <div class="mt-10 text-right">
          <SiteButton href="#zayavka" with-arrow>Запросить коммерческое предложение</SiteButton>
        </div>
      </div>
    </section>
  </article>
</template>
