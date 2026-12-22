<script setup lang="ts">
import type { CategoryCardDto, ServiceCardDto, SiteDto } from "~/types/catalog";

const props = withDefaults(defineProps<{
  site: SiteDto;
  categories: CategoryCardDto[];
  services?: ServiceCardDto[];
  aboutHref?: string | null;
  active?: boolean;
}>(), { services: () => [], aboutHref: null, active: true });
const displayPhone = computed(() => props.site.phone.replace(/^\+7\s*/, '8 ').replace(/(\d{3})-(\d{2})-(\d{2})$/, '$1 $2 $3'));

/**
 * Размеры и цвета — из макета `docs/STR_site_2_Folder/STR_site_2.ai` (артборд 1920):
 * тёмная полоса #262626 высотой 153 px, текст навигации 31.25 px белый,
 * телефон 44.49 px жирный.
 */
const menuLink = "flex min-h-11 items-center px-4 py-2 text-sm text-coal transition-colors hover:text-black hover:no-underline focus-visible:outline-flame";
const menuActive = "bg-black/5 text-black!";
const navText = "text-[clamp(16px,1.628vw,31.25px)] leading-none font-medium whitespace-nowrap text-white";
const navItem = `flex min-h-11 shrink-0 items-center ${navText} transition-colors hover:text-flame hover:no-underline focus-visible:outline-flame`;
const navStatic = `flex min-h-11 shrink-0 items-center ${navText}`;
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
const aboutLink = computed(() => props.aboutHref || "/o-kompanii");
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
    class="inset-x-0 top-0 z-50 h-[clamp(64px,7.969vw,153px)] bg-carbon text-white transition-[opacity,transform,visibility] motion-reduce:transition-none"
    :class="['relative', active ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-full opacity-0']"
    :inert="!active"
  >
    <div class="relative flex h-full items-center justify-between px-[clamp(20px,5.479vw,105.2px)]">
      <SiteBrand class="shrink-0" />

      <nav class="hidden flex-1 items-center justify-evenly gap-4 lg:flex" aria-label="Основное меню">
        <span :class="[navStatic, 'gap-[clamp(4px,0.36vw,7px)]']"><SiteIcon name="mockup-pin" class="h-[clamp(20px,1.99vw,38.2px)] w-[clamp(14px,1.396vw,26.8px)] shrink-0" />Москва</span>
        <details class="group relative" @click="handleMenuClick">
          <summary :class="[navItem, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden', catalogActive ? 'text-flame' : '']">Каталог</summary>
          <div class="absolute left-0 top-full max-h-[70dvh] w-80 overflow-auto rounded-card border border-rail bg-white p-2 text-coal shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)]">
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
          </div>
        </details>
        <NuxtLink to="/zakupki" :class="[navItem, isActive('/zakupki') ? 'text-flame' : '']">Закупки</NuxtLink>
        <NuxtLink :to="aboutLink" :class="[navItem, aboutActive ? 'text-flame' : '']">О компании</NuxtLink>
      </nav>

      <div class="flex shrink-0 items-center gap-[clamp(12px,1.615vw,31px)]">
        <div class="relative hidden xl:block">
          <a :href="telHref(site.phone)" class="block text-[clamp(20px,2.317vw,44.49px)] leading-none font-bold whitespace-nowrap text-white hover:text-flame hover:no-underline focus-visible:outline-flame">{{ displayPhone }}</a>
          <span class="absolute left-0 top-full mt-[min(0.36vw,6.91px)] flex items-center gap-2.5 text-[clamp(13px,1.3vw,24px)] leading-none font-black text-white">
            <span class="online-dot size-[clamp(9px,0.729vw,14px)] shrink-0 rounded-full bg-[#0AE254]" aria-hidden="true" />
            <span class="shine-gold text-[clamp(11px,1.05vw,18px)] whitespace-nowrap italic uppercase">Спецтех ресурс онлайн</span>
          </span>
        </div>
        <a :href="telHref(site.phone)" class="hidden min-h-11 items-center text-[clamp(15px,1.6vw,20px)] leading-none font-bold whitespace-nowrap text-white hover:text-flame hover:no-underline focus-visible:outline-flame min-[450px]:flex xl:hidden">{{ displayPhone }}</a>
        <a href="#zayavka" class="btn-skew hidden h-[clamp(38px,2.76vw,53px)] min-h-11 shrink-0 items-center justify-center rounded-none bg-flame px-[50px] text-[clamp(13px,0.95vw,16px)] leading-none [font-family:var(--font-logo)] font-black italic whitespace-nowrap text-carbon transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset min-[550px]:inline-flex">Запросить расчет</a>
        <details class="group relative lg:hidden" @click="handleMenuClick">
          <summary class="flex size-11 cursor-pointer list-none items-center justify-center rounded-none border border-white/30 text-white transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-flame [&::-webkit-details-marker]:hidden" aria-label="Меню"><SiteIcon name="menu" class="size-5" :stroke-width="2" /><span class="sr-only">Меню</span></summary>
          <nav class="absolute right-0 top-full max-h-[75dvh] w-[min(320px,calc(100vw-40px))] overflow-auto border border-rail bg-white px-5 py-3 text-coal shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)]" aria-label="Мобильное меню">
            <a href="#zayavka" class="btn-skew mb-2 flex min-h-11 items-center justify-center rounded-none bg-flame px-[50px] text-[clamp(13px,0.95vw,16px)] [font-family:var(--font-logo)] font-black italic text-carbon transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset min-[550px]:hidden">Запросить расчет</a>
            <NuxtLink to="/catalog" :class="[menuLink, catalogActive ? menuActive : '']">Каталог техники</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
            <NuxtLink v-for="service in services" :key="service.slug" :to="service.href" :class="[menuLink, isActive(service.href) ? menuActive : '']">{{ service.title }}</NuxtLink>
            <NuxtLink to="/stoimost" :class="[menuLink, isActive('/stoimost') ? 'text-black' : '']">Стоимость</NuxtLink>
            <NuxtLink to="/#smena" :class="menuLink">Условия аренды</NuxtLink>
            <NuxtLink to="/zakupki" :class="[menuLink, isActive('/zakupki') ? 'text-black' : '']">Закупки</NuxtLink>
            <NuxtLink :to="aboutLink" :class="menuLink">О компании</NuxtLink>
            <NuxtLink to="/kontakty" :class="[menuLink, isActive('/kontakty') ? 'text-black' : '']">Контакты</NuxtLink>
            <a :href="telHref(site.phone)" :class="menuLink">{{ displayPhone }}</a>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>
