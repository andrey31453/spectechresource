<script setup lang="ts">
import type { ProductCardDto, ServiceCardDto } from "~/types/catalog";
import { homeQuickPicks } from "~/utils/home-quick-picks";
import { formatPriceShort } from "~/utils/price";

const props = defineProps<{ products: ProductCardDto[]; services: ServiceCardDto[] }>();
const machines = computed(() => homeQuickPicks(props.products));
const failedImages = ref<Record<string, boolean>>({});
const shell = "mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]";
const heading = "m-0! max-w-5xl text-[clamp(28px,3.8vw,64px)]! leading-[1.08]! font-medium! tracking-normal! normal-case! text-inherit! [overflow-wrap:anywhere]";
const copy = "m-0! max-w-[68ch] text-base! leading-[1.7]! text-inherit!";
const button = "btn-skew inline-flex! min-h-11! max-w-full items-center justify-center gap-3 rounded-none bg-flame px-[50px] py-3 text-center text-[clamp(13px,0.95vw,16px)]! leading-snug! font-black! italic text-carbon! no-underline! [font-family:var(--font-logo)] transition-none! hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none!";
const serviceLink = "block px-2 py-2 text-center text-[clamp(13px,0.95vw,16px)]! leading-snug! font-black! italic text-white! no-underline! [font-family:var(--font-logo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const cardTitle = "m-0! text-xl! leading-snug! font-bold! tracking-normal! normal-case! text-inherit!";
const tasks = [
  { title: "Подготовить участок", text: "Планировка территории под следующий этап строительства. При подборе важны грунт, площадь и требуемые отметки." },
  { title: "Разработать котлован или траншею", text: "Выемка грунта на заданную глубину. Размеры выемки и место для складирования определяют требования к машине." },
  { title: "Переместить или погрузить материал", text: "Погрузка и перемещение по площадке. Оборудование подбирается по материалу, объёму и точке подачи." },
  { title: "Достать до сложной зоны", text: "Работа за препятствием или при перепаде высот требует подходящего вылета, глубины и габаритов техники." },
];
const questions = [
  { title: "Объём ковша", text: "Соотносим с объёмом выемки и погрузки: этот параметр влияет на количество рабочих циклов." },
  { title: "Навесное оборудование", text: "Выбираем под операцию и материал: разработка грунта и захват крупных элементов требуют разных решений." },
  { title: "Глубина и вылет", text: "Проверяем, достанет ли оборудование до рабочей точки с доступного места установки машины." },
  { title: "Габариты и ходовая часть", text: "Учитываем ширину проездов, место для манёвра и основание, на котором предстоит работать." },
];
const preparation = [
  "Подъезд: габариты ворот и поворотов, состояние дороги и основания.",
  "Рабочая зона: место установки машины, подземные сети и воздушные линии.",
  "Въезд: пропуск, часы доступа и телефон встречающего на объекте.",
];
const costs = [
  { icon: "excavator", title: "Техника и оборудование", text: "Ставка выбранной модели и оборудование для ваших операций." },
  { icon: "clock", title: "Срок аренды", text: "Период заказа и количество рабочих смен." },
  { icon: "truck", title: "Доставка", text: "Перевозка до площадки и обратно с учётом адреса объекта." },
  { icon: "helmet", title: "Состав работ", text: "Объём операций и участие машиниста в заказе." },
];
const orderSteps = [
  { title: "Заявка", text: "Фиксируем задачу, адрес и планируемые даты работ." },
  { title: "Подбор техники", text: "Сопоставляем параметры машины с объёмом работ и площадкой." },
  { title: "Расчёт", text: "Собираем стоимость техники, периода аренды, доставки и работ." },
  { title: "Подача на объект", text: "Организуем доставку по условиям согласованного заказа." },
];
</script>

<template>
  <div data-home-editorial class="bg-[#f9fafc] font-sans text-carbon [&_section]:scroll-mt-24">
    <section id="geografiya" class="bg-carbon text-white" aria-labelledby="home-address-title">
      <div :class="shell">
        <SectionKicker text="География" tone="dark" />
        <h2 id="home-address-title" :class="heading"><span class="text-flame!">Москва</span> и <span class="text-flame!">Московская область</span> — работаем здесь</h2>
        <p :class="[copy, 'mt-6!']">Широкий ассортимент спецтехники для объектов в Москве и по всей Московской области.</p>
        <div class="mt-8 grid! gap-8 md:grid-cols-2">
          <div>
            <h3 :class="cardTitle">Москва</h3>
            <p :class="[copy, 'mt-4!']">Для городской стройки учитываем тесные проезды, место установки машины и правила въезда на площадку.</p>
          </div>
          <div>
            <h3 :class="cardTitle">Московская область</h3>
            <p :class="[copy, 'mt-4!']">Для загородных участков и территорий предприятий учитываем маршрут доставки, подъездные дороги и основание рабочей зоны.</p>
          </div>
        </div>
      </div>
    </section>

    <section id="podbor" aria-labelledby="home-machines-title">
      <div :class="shell">
        <SectionKicker text="Подбор техники" />
        <h2 id="home-machines-title" :class="heading">Выбирайте по мощности и цене</h2>
        <p :class="[copy, 'mt-6!']">Модели, рабочие характеристики и ставки — рядом. Сравните технику под глубину выемки, объём погрузки и условия вашего объекта.</p>
        <div v-if="machines.length" class="mt-10 grid! gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="machine in machines" :key="machine.id" class="flex min-w-0 flex-col bg-[#edeff5] p-6">
            <div class="mb-6 flex aspect-[4/3] items-center justify-center bg-white">
              <img v-if="machine.photo && !failedImages[machine.id]" :src="machine.photo" :alt="`${machine.brand} ${machine.model}`" width="480" height="360" loading="lazy" decoding="async" class="h-full w-full object-contain" @error="failedImages[machine.id] = true">
              <span v-else class="text-sm text-ash">Фото уточняется</span>
            </div>
            <h3 :class="cardTitle">{{ machine.brand }} {{ machine.model }}</h3>
            <p v-if="machine.shortDesc" :class="[copy, 'mt-3!']">{{ machine.shortDesc }}</p>
            <dl v-if="machine.specs.length" class="my-5! space-y-2 text-sm">
              <div v-for="spec in machine.specs.slice(0, 3)" :key="spec.name" class="flex flex-wrap justify-between gap-x-4 border-b border-rail pb-2">
                <dt>{{ spec.name }}</dt><dd class="m-0! font-semibold">{{ spec.value }}</dd>
              </div>
            </dl>
            <p class="mt-auto! pt-5 text-xl! font-black italic [font-family:var(--font-logo)]">{{ formatPriceShort(machine.pricePerShift ?? machine.pricePerHour, machine.pricePerShift !== null ? 'SHIFT' : 'HOUR') }}</p>
            <a :href="machine.href" :class="[button, 'mt-4']">Узнать условия аренды</a>
          </article>
        </div>
        <p v-else :class="[copy, 'mt-8!']">Карточки техники пока не опубликованы. Подбор можно начать с заявки.</p>
        <a href="/catalog" :class="[button, 'mt-8']">Вся техника</a>
      </div>
    </section>

    <section id="o-kompanii" class="bg-carbon text-white" aria-labelledby="home-result-title">
      <div :class="shell">
        <SectionKicker text="О компании" tone="dark" />
        <h2 id="home-result-title" :class="heading">Нужный результат. Подходящая техника</h2>
        <div class="mt-10 grid! gap-8 lg:grid-cols-2">
          <p :class="copy">Котлован нужной глубины, спланированный участок, погруженный материал. Подбираем технику под конкретную работу, чтобы нехватка вылета или неподходящие габариты не стали причиной повторного заказа.</p>
          <div class="space-y-6">
            <p :class="copy">«СПЕЦТЕХРЕСУРС» — аренда спецтехники для объектов в Москве и Московской области. Учитываем объём, грунт, подъезд и место для манёвра.</p>
            <p :class="copy">Не тратьте время на перебор моделей: разберём задачу, подберём рабочие параметры и подготовим расчёт аренды.</p>
            <a href="#zayavka" :class="[button, 'mt-8']">Обсудить мой объект</a>
          </div>
        </div>
      </div>
    </section>

    <section id="zadachi" aria-labelledby="home-tasks-title">
      <div :class="shell">
        <SectionKicker text="Направления работ" />
        <h2 id="home-tasks-title" :class="heading">Ваша задача — точка старта</h2>
        <p :class="[copy, 'mt-6!']">Марку знать необязательно. Для начала подбора важнее работа, которую должна выполнить машина.</p>
        <div class="mt-10 grid! gap-x-10 gap-y-8 md:grid-cols-2">
          <article v-for="(task, index) in tasks" :key="task.title" class="border-t-4 border-flame pt-5">
            <span class="mb-4 block text-sm font-bold" aria-hidden="true">0{{ index + 1 }}</span>
            <h3 :class="cardTitle">{{ task.title }}</h3>
            <p :class="[copy, 'mt-3!']">{{ task.text }}</p>
          </article>
        </div>
        <a href="#zayavka" :class="[button, 'mt-8']">Описать задачу</a>
      </div>
    </section>

    <section id="uslugi" aria-labelledby="home-services-title" class="bg-white">
      <div :class="shell">
        <SectionKicker text="Услуги" />
        <h2 id="home-services-title" :class="heading">Услуги под задачи стройки</h2>
        <p :class="[copy, 'mt-6!']">Нужна конкретная работа? В карточках услуг — описание направления и переход к подробностям заказа.</p>
        <div v-if="services.length" class="mt-10 grid! gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="service in services" :key="service.slug" data-home-service-card class="group relative flex min-w-0 flex-col border-t-4 border-flame bg-[#edeff5] p-6 transition-colors hover:bg-flame focus-within:bg-flame motion-reduce:transition-none md:p-8">
            <SiteIcon name="excavator" class="mb-6 h-12 w-12 text-carbon" />
            <h3 :class="[cardTitle, '[overflow-wrap:anywhere]']"><a :href="service.href" class="text-inherit! no-underline! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-carbon">{{ service.title }}</a></h3>
            <p :class="[copy, 'mt-4! mb-6! whitespace-pre-line [overflow-wrap:anywhere]']">{{ service.description?.trim() || 'Перейдите на страницу услуги: там можно уточнить состав работ и оставить заявку.' }}</p>
            <div data-home-service-panel class="-mx-6 -mb-6 mt-auto bg-coal px-6 py-4 md:-mx-8 md:-mb-8 md:px-8 [@media(hover:hover)]:invisible [@media(hover:hover)]:opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <a :href="service.href" :aria-label="`Подробнее об услуге: ${service.title}`" :class="serviceLink">Подробнее об услуге</a>
            </div>
          </article>
        </div>
        <p v-else :class="[copy, 'mt-8!']">Список услуг пока не опубликован. Обсудить нужные работы можно через заявку.</p>
      </div>
    </section>

    <section id="formaty" class="bg-carbon text-white" aria-labelledby="home-rental-title">
      <div :class="shell">
        <SectionKicker text="Форматы аренды" tone="dark" />
        <h2 id="home-rental-title" :class="heading">Арендуйте для работы, не покупайте ради этапа</h2>
        <div class="mt-8 grid! gap-8 md:grid-cols-2">
          <p :class="copy">Для разовой выемки грунта или сезонной нагрузки необязательно покупать машину. Аренда даёт возможность направить бюджет на текущую работу, а не на приобретение и содержание техники.</p>
          <p :class="copy">На каждом этапе — свои требования: глубина для котлована, оборудование для погрузки, габариты для тесной площадки. Подбирайте машину под этап, а период аренды — под объём работ.</p>
        </div>
      </div>
    </section>

    <section id="vybor" aria-labelledby="home-choice-title">
      <div :class="shell">
        <SectionKicker text="Критерии выбора" />
        <h2 id="home-choice-title" :class="heading">Подбор без лишнего перебора</h2>
        <div class="mt-10 grid! gap-5 md:grid-cols-2">
          <article v-for="question in questions" :key="question.title" class="bg-[#edeff5] p-6 md:p-8">
            <h3 :class="cardTitle">{{ question.title }}</h3>
            <p :class="[copy, 'mt-4!']">{{ question.text }}</p>
          </article>
        </div>
        <a href="#zayavka" :class="[button, 'mt-8']">Получить помощь с выбором</a>
      </div>
    </section>

    <section id="podgotovka" class="bg-carbon text-white" aria-labelledby="home-preparation-title">
      <div :class="[shell, 'grid! gap-10 lg:grid-cols-2']">
        <div>
          <SectionKicker text="Подготовка" tone="dark" />
          <h2 id="home-preparation-title" :class="heading">Подготовьте въезд — сберегите время</h2>
          <p :class="[copy, 'mt-6!']">Узкие ворота, закрытый въезд или сети в рабочей зоне могут задержать начало работ. Эти ограничения важно учесть до подачи техники.</p>
        </div>
        <div>
          <ul class="m-0! list-none space-y-4 p-0!">
            <li v-for="item in preparation" :key="item" class="border-l-4 border-flame pl-5 text-base leading-relaxed">{{ item }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section id="smena" aria-labelledby="home-cost-title">
      <div :class="shell">
        <SectionKicker text="Стоимость" />
        <h2 id="home-cost-title" :class="heading">Стоимость аренды под ваш объект</h2>
        <p :class="[copy, 'mt-6!']">В расчёте учитываем не только ставку. Вот основные параметры бюджета заказа.</p>
        <div data-home-cost-cards class="mt-10 grid! gap-5 md:grid-cols-2 xl:grid-cols-4">
          <article v-for="item in costs" :key="item.title" class="min-w-0 bg-[#edeff5] p-6">
            <SiteIcon :name="item.icon" class="mb-6 h-12 w-12 text-carbon" />
            <h3 :class="cardTitle">{{ item.title }}</h3>
            <p :class="[copy, 'mt-4!']">{{ item.text }}</p>
          </article>
        </div>
        <div data-home-cost-cta class="mt-8 grid! gap-6 border-t-4 border-flame bg-carbon p-6 text-white md:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h3 :class="cardTitle">От задачи — к сумме заказа</h3>
            <p :class="[copy, 'mt-3!']">Укажите работу, адрес и период аренды. Подготовим расчёт с учётом этих данных.</p>
          </div>
          <a href="#zayavka" :class="button">Узнать стоимость для моего объекта</a>
        </div>
      </div>
    </section>

    <section id="poryadok" class="bg-carbon text-white" aria-labelledby="home-order-title">
      <div :class="shell">
        <SectionKicker text="Порядок работы" tone="dark" />
        <div class="grid! gap-8 lg:grid-cols-2 lg:items-center">
          <h2 id="home-order-title" :class="[heading, 'uppercase! font-bold! max-w-[14ch]']">Четыре шага до подачи техники</h2>
          <p :class="copy">От заявки и подбора машины — к расчёту и подаче техники на объект. Каждый этап согласуем с учётом вашей задачи и условий площадки.</p>
        </div>
        <div class="relative mt-10 lg:pr-12" data-home-order-flow>
          <svg data-home-order-arrow aria-hidden="true" viewBox="0 0 1710 72.25" preserveAspectRatio="none" class="pointer-events-none absolute top-[85px] left-0 hidden h-[72.25px] w-full fill-none stroke-flame lg:block" stroke-width="1.5"><path d="M0 36.125H1708.55M1674.125 0 1710 36.125 1674.125 72.25" /></svg>
          <ol class="m-0! grid! list-none gap-x-8 gap-y-10 p-0! md:grid-cols-2 lg:grid-cols-4">
            <li v-for="(step, index) in orderSteps" :key="step.title" class="relative min-w-0">
              <span class="mb-2 block text-xl font-medium text-flame" aria-hidden="true">0{{ index + 1 }}</span>
              <h3 :class="[cardTitle, 'min-h-14 uppercase!']">{{ step.title }}</h3>
              <svg data-home-step-mark aria-hidden="true" viewBox="0 0 176.878 7.572" class="my-5 block h-[7.572px] w-[min(100%,176.878px)] fill-flame"><path d="M0 7.572 7.128 0H176.878L169.749 7.572Z" /></svg>
              <p :class="[copy, 'mt-4!']">{{ step.text }}</p>
            </li>
          </ol>
        </div>
        <a href="#zayavka" :class="[button, 'mt-10']">Начать подбор</a>
      </div>
    </section>

    <section id="dokumenty" aria-labelledby="home-documents-title">
      <div :class="shell">
        <SectionKicker text="Документы" />
        <h2 id="home-documents-title" :class="heading">Условия аренды — в договоре</h2>
        <div class="mt-8 grid! gap-8 md:grid-cols-2">
          <p :class="copy">Предмет аренды, оплата и обязанности сторон фиксируются в договоре. Период и объём выполненных работ — в документах по заказу.</p>
          <p :class="copy">Нужны реквизиты для оформления? Данные компании и способы связи собраны в разделе «Контакты».</p>
        </div>
        <a href="/kontakty" :class="[button, 'mt-6']">Контакты и реквизиты</a>
      </div>
    </section>

    <section id="cta" class="bg-carbon text-white" aria-labelledby="home-period-title">
      <div :class="[shell, 'grid! gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end']">
        <div>
          <SectionKicker text="Расчёт заказа" tone="dark" />
          <h2 id="home-period-title" :class="heading">Считайте весь заказ, не одну смену</h2>
        </div>
        <div class="space-y-6">
          <p :class="copy">Для нескольких смен важна общая сумма. Рассчитаем период аренды, доставку и состав работ — получите основу для планирования бюджета объекта.</p>
          <a href="#zayavka" :class="[button, 'mt-8']">Запросить расчёт</a>
        </div>
      </div>
    </section>

  </div>
</template>
