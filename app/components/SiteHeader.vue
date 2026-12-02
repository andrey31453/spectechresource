<script setup lang="ts">
import type { CategoryCardDto, ServiceCardDto, SiteDto } from "~/types/catalog";

const props = withDefaults(defineProps<{
  site: SiteDto;
  categories: CategoryCardDto[];
  services?: ServiceCardDto[];
  aboutHref?: string | null;
  active?: boolean;
} >(), { services: () => [], aboutHref: null, active: true });
const displayPhone = computed(() => props.site.phone.replace(/^\+7\s*/, '8 ').replace(/(\d{3})-(\d{2})-(\d{2})$/, '$1 $2 $3'));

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
const aboutLink = computed(() => props.aboutHref || "/#o-kompanii");
const aboutActive = computed(() => (props.aboutHref ? isActive(props.aboutHref) : false));
/** Категории и товары живут в корне под /arenda-…, а не под /catalog. */
const catalogActive = computed(() =>
  route.path === "/catalog"
  || route.path.startsWith("/catalog/")
  || route.path.startsWith("/arenda-"),
);
</script>

<template>
  <header
    ref="header"
    class="inset-x-0 top-0 z-50 h-[clamp(72px,11.2vw,215px)] bg-canvas text-coal transition-[opacity,transform,visibility] motion-reduce:transition-none"
    :class="['relative', active ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-full opacity-0']"
    :inert="!active"
  >
    <div class="relative flex h-full items-center justify-between gap-[clamp(12px,1.6vw,30px)] px-[clamp(20px,2vw,40px)]">
      <SiteBrand class="shrink-0" />

      <nav class="hidden flex-1 items-center justify-evenly gap-4 lg:flex" aria-label="Основное меню">
        <span :class="[navStatic, 'gap-2']"><SiteIcon name="mockup-pin" class="h-[clamp(24px,2.1406vw,41.1px)] w-[clamp(16px,1.4036vw,26.95px)] shrink-0" />Москва</span>
        <details class="group relative" @click="handleMenuClick">
          <summary :class="[navItem, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden', catalogActive ? 'text-black' : '']">Каталог</summary>
          <div class="absolute left-0 top-full max-h-[70dvh] w-80 overflow-auto rounded-card border border-rail bg-white p-2 text-coal shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)]">
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
          </div>
        </details>
        <NuxtLink :to="aboutLink" :class="[navItem, aboutActive ? 'text-black' : '']">О компании</NuxtLink>
      </nav>

      <div class="flex shrink-0 items-center gap-[clamp(12px,1.8vw,35px)]">
        <div class="relative hidden xl:block">
          <a :href="telHref(site.phone)" class="block text-[clamp(20px,2.32vw,44.49px)] leading-none font-bold whitespace-nowrap text-coal hover:text-black hover:no-underline focus-visible:outline-flame">{{ displayPhone }}</a>
          <span class="absolute left-0 top-full mt-[min(0.36vw,6.91px)] flex items-center gap-1.5 text-[clamp(12px,1.18vw,22.49px)] leading-none font-medium text-coal">
            <span class="size-2 shrink-0 rounded-full bg-[#0AE254]" aria-hidden="true" />
            <span class="opacity-50">Мы онлайн</span>
          </span>
        </div>
        <a :href="telHref(site.phone)" class="hidden min-h-11 items-center text-[clamp(15px,1.6vw,20px)] leading-none font-bold whitespace-nowrap text-coal hover:text-black hover:no-underline focus-visible:outline-flame min-[450px]:flex xl:hidden">{{ displayPhone }}</a>
        <a href="#zayavka" class="hidden h-[45px] shrink-0 items-center justify-center rounded-[20px] bg-flame px-[clamp(12px,1.365vw,26.2px)] text-[clamp(14px,1.375vw,26.39px)] leading-none font-normal whitespace-nowrap text-coal transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-flame min-[550px]:inline-flex xl:h-[min(2.34375vw,45px)] xl:min-h-8 xl:w-[min(14.6354vw,281px)] xl:px-0">Запросить расчет</a>
        <details class="group relative lg:hidden" @click="handleMenuClick">
          <summary class="flex size-11 cursor-pointer list-none items-center justify-center rounded-[20px] border border-rail text-coal transition-colors hover:border-coal/40 hover:bg-black/5 focus-visible:outline-flame [&::-webkit-details-marker]:hidden" aria-label="Меню"><SiteIcon name="menu" class="size-5" :stroke-width="2" /><span class="sr-only">Меню</span></summary>
          <nav class="absolute right-0 top-full max-h-[75dvh] w-[min(320px,calc(100vw-40px))] overflow-auto border border-rail bg-white px-5 py-3 text-coal shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)]" aria-label="Мобильное меню">
            <a href="#zayavka" class="mb-2 flex min-h-11 items-center justify-center rounded-[20px] bg-flame px-4 text-sm font-medium text-coal transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-flame min-[550px]:hidden">Запросить расчет</a>
            <NuxtLink to="/catalog" :class="[menuLink, catalogActive ? menuActive : '']">Каталог техники</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
            <NuxtLink v-for="service in services" :key="service.slug" :to="service.href" :class="[menuLink, isActive(service.href) ? menuActive : '']">{{ service.title }}</NuxtLink>
            <NuxtLink to="/stoimost" :class="[menuLink, isActive('/stoimost') ? 'text-black' : '']">Стоимость</NuxtLink>
            <NuxtLink to="/#smena" :class="menuLink">Условия аренды</NuxtLink>
            <NuxtLink :to="aboutLink" :class="menuLink">О компании</NuxtLink>
            <NuxtLink to="/kontakty" :class="[menuLink, isActive('/kontakty') ? 'text-black' : '']">Контакты</NuxtLink>
            <a :href="telHref(site.phone)" :class="menuLink">{{ displayPhone }}</a>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>
