<script setup lang="ts">
import type { CategoryCardDto, ServiceCardDto, SiteDto } from "~/types/catalog";

withDefaults(defineProps<{
  site: SiteDto;
  categories: CategoryCardDto[];
  services?: ServiceCardDto[];
  fixed?: boolean;
  active?: boolean;
} >(), { services: () => [], fixed: false, active: true });

const menuLink = "flex min-h-11 items-center px-4 py-2 text-sm text-coal transition-colors hover:text-black hover:no-underline focus-visible:outline-flame";
const menuActive = "bg-black/5 text-black!";
const navItem = "flex min-h-11 shrink-0 items-center whitespace-nowrap text-[clamp(17px,1.72vw,33px)] leading-none font-medium text-coal transition-colors hover:text-black hover:no-underline focus-visible:outline-flame";
const navStatic = "flex min-h-11 shrink-0 items-center whitespace-nowrap text-[clamp(17px,1.72vw,33px)] leading-none font-medium text-coal";
const header = ref<HTMLElement | null>(null);
const route = useRoute();
watch(() => route.fullPath, () => {
  header.value?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => { menu.open = false; });
});
function handleMenuClick(event: MouseEvent) {
  if (!(event.currentTarget instanceof HTMLDetailsElement)) return;
  const current = event.currentTarget;
  if (event.target instanceof Element && event.target.closest("a")) {
    current.open = false;
    return;
  }
  if (!(event.target instanceof Element) || !event.target.closest('summary')) return;
  event.preventDefault();
  current.open = !current.open;
  if (current.open) {
    header.value?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => {
      if (menu !== current) menu.open = false;
    });
  }
}
function closeMenusOutside(event: MouseEvent) {
  if (event.target instanceof Element && !event.target.closest('details')) {
    header.value?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => { menu.open = false; });
  }
}
function closeMenusOnEscape(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  header.value?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => { menu.open = false; });
}
onMounted(() => {
  document.addEventListener("click", closeMenusOutside);
  document.addEventListener("keydown", closeMenusOnEscape);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", closeMenusOutside);
  document.removeEventListener("keydown", closeMenusOnEscape);
});
const isActive = (path: string) => path === "/catalog"
  ? route.path === "/catalog" || route.path.startsWith("/catalog/")
  : route.path === path || (path !== "/" && route.path.startsWith(`${path}/`));
</script>

<template>
  <header
    ref="header"
    class="inset-x-0 top-0 z-50 h-[clamp(72px,11.2vw,215px)] bg-canvas text-coal transition-[opacity,transform,visibility] motion-reduce:transition-none"
    :class="[fixed ? 'fixed' : 'sticky', active ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-full opacity-0']"
    :inert="!active"
  >
    <div class="relative flex h-full items-center justify-between gap-[clamp(12px,1.6vw,30px)] px-[clamp(20px,5.47vw,105px)]">
      <SiteBrand class="shrink-0 xl:absolute xl:left-[min(5.429vw,104.236px)] xl:top-[min(1.6704vw,32.071px)]" />

      <nav class="hidden items-center gap-[clamp(16px,3.4vw,64px)] lg:flex xl:absolute xl:left-[min(21.5625vw,414px)] xl:top-[min(6.1328vw,117.75px)] xl:gap-0" aria-label="Основное меню">
        <span :class="[navStatic, 'gap-2']"><SiteIcon name="mockup-pin" class="h-[clamp(24px,2.1406vw,41.1px)] w-[clamp(16px,1.4036vw,26.95px)] shrink-0" />Москва</span>
        <details class="group relative xl:ml-[min(3.4333vw,65.92px)]" @click="handleMenuClick">
          <summary :class="[navItem, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden', isActive('/catalog') ? 'text-black' : '']">Каталог</summary>
          <div class="absolute left-0 top-full max-h-[70dvh] w-80 overflow-auto rounded-card border border-rail bg-white p-2 text-coal">
            <NuxtLink to="/catalog" :class="[menuLink, isActive('/catalog') && route.path === '/catalog' ? menuActive : '']">Весь каталог</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
          </div>
        </details>
        <NuxtLink to="/#o-kompanii" class="xl:ml-[min(2.4354vw,46.76px)]" :class="[navItem, isActive('/o-kompanii') ? 'text-black' : '']">О компании</NuxtLink>
      </nav>

      <div class="flex shrink-0 items-center gap-[clamp(12px,1.8vw,35px)] xl:contents">
        <div class="hidden flex-col items-start xl:absolute xl:left-[min(58.1875vw,1117.2px)] xl:top-[min(6.076vw,116.66px)] xl:flex">
          <a :href="telHref(site.phone)" class="text-[clamp(20px,2.32vw,44.49px)] leading-none font-bold whitespace-nowrap text-coal hover:text-black hover:no-underline focus-visible:outline-flame">{{ site.phone.replace(/^\+7\s*/, '8 ').replace(/(\d{3})-(\d{2})-(\d{2})$/, '$1 $2 $3') }}</a>
          <span class="mt-[min(0.36vw,6.91px)] flex items-center gap-1.5 text-[clamp(12px,1.18vw,22.49px)] leading-none font-medium text-coal">
            <span class="size-2 shrink-0 rounded-full bg-[#0AE254]" aria-hidden="true" />
            <span class="opacity-50">Мы онлайн</span>
          </span>
        </div>
        <a href="#zayavka" class="inline-flex h-[45px] shrink-0 items-center justify-center rounded-[20px] bg-flame px-[clamp(12px,1.365vw,26.2px)] text-[clamp(14px,1.375vw,26.39px)] leading-none font-normal whitespace-nowrap text-coal transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-flame xl:absolute xl:left-[min(79.5057vw,1526.51px)] xl:top-[min(5.9896vw,115px)] xl:h-[min(2.34375vw,45px)] xl:min-h-8 xl:w-[min(14.6354vw,281px)] xl:px-0">Запросить расчет</a>
        <details class="group relative lg:hidden" @click="handleMenuClick">
          <summary class="flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-bold text-coal [&::-webkit-details-marker]:hidden">Меню <SiteIcon name="chevron" class="size-3 group-open:rotate-180" /></summary>
          <nav class="absolute right-0 top-full max-h-[75dvh] w-[min(320px,calc(100vw-40px))] overflow-auto border border-rail bg-white px-5 py-3 text-coal" aria-label="Мобильное меню">
            <NuxtLink to="/catalog" :class="[menuLink, isActive('/catalog') ? menuActive : '']">Каталог техники</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
            <NuxtLink v-for="service in services" :key="service.slug" :to="service.href" :class="[menuLink, isActive(service.href) ? menuActive : '']">{{ service.title }}</NuxtLink>
            <NuxtLink to="/stoimost" :class="[menuLink, isActive('/stoimost') ? 'text-black' : '']">Стоимость</NuxtLink>
            <NuxtLink to="/#smena" :class="menuLink">Условия аренды</NuxtLink>
            <NuxtLink to="/#o-kompanii" :class="menuLink">О компании</NuxtLink>
            <NuxtLink to="/kontakty" :class="[menuLink, isActive('/kontakty') ? 'text-black' : '']">Контакты</NuxtLink>
            <a :href="telHref(site.phone)" :class="menuLink">{{ site.phone }}</a>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>
