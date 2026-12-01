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
const navItem = "flex min-h-11 shrink-0 items-center whitespace-nowrap text-[clamp(16px,1.63vw,31.25px)] leading-none font-medium text-coal transition-colors hover:text-black hover:no-underline focus-visible:outline-flame";
const navStatic = "flex min-h-11 shrink-0 items-center whitespace-nowrap text-[clamp(16px,1.63vw,31.25px)] leading-none font-medium text-coal";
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
    class="inset-x-0 top-0 z-50 h-[clamp(72px,11.2vw,215px)] border-b border-rail bg-canvas text-coal transition-[opacity,transform,visibility] motion-reduce:transition-none"
    :class="[fixed ? 'fixed' : 'sticky', active ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-full opacity-0']"
    :inert="!active"
  >
    <div class="flex h-full items-center justify-between gap-[clamp(12px,1.6vw,30px)] px-[clamp(20px,5.47vw,105px)]">
      <SiteBrand />

      <nav class="hidden items-center gap-[clamp(16px,3.4vw,64px)] lg:flex" aria-label="Основное меню">
        <span :class="[navStatic, 'gap-2']"><SiteIcon name="pin" class="size-[1em] shrink-0" />Москва</span>
        <details class="group relative" @click="handleMenuClick">
          <summary :class="[navItem, 'cursor-pointer list-none gap-2 [&::-webkit-details-marker]:hidden', isActive('/catalog') ? 'text-black' : '']">Каталог <SiteIcon name="chevron" class="size-3 transition-transform group-open:rotate-180" /></summary>
          <div class="absolute left-0 top-full max-h-[70dvh] w-80 overflow-auto rounded-card border border-rail bg-white p-2 text-coal">
            <NuxtLink to="/catalog" :class="[menuLink, isActive('/catalog') && route.path === '/catalog' ? menuActive : '']">Весь каталог</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="category.href" :class="[menuLink, isActive(category.href) ? menuActive : '']">{{ category.title }}</NuxtLink>
          </div>
        </details>
        <NuxtLink to="/#o-kompanii" :class="[navItem, isActive('/o-kompanii') ? 'text-black' : '']">О компании</NuxtLink>
      </nav>

      <div class="flex shrink-0 items-center gap-[clamp(12px,1.8vw,35px)]">
        <div class="hidden flex-col items-end xl:flex">
          <a :href="telHref(site.phone)" class="text-[clamp(20px,2.32vw,44.49px)] leading-none font-bold whitespace-nowrap text-coal hover:text-black hover:no-underline focus-visible:outline-flame">{{ site.phone }}</a>
          <span class="mt-[clamp(4px,0.5vw,9px)] flex items-center gap-1.5 text-[clamp(12px,1.18vw,22.49px)] leading-none font-medium text-coal">
            <span class="size-2 shrink-0 rounded-full bg-[#0AE254]" aria-hidden="true" />
            Мы онлайн
          </span>
        </div>
        <a href="#zayavka" class="inline-flex h-[45px] shrink-0 items-center justify-center rounded-[20px] bg-flame px-[clamp(12px,1.365vw,26.2px)] text-[clamp(14px,1.375vw,26.39px)] leading-none font-medium whitespace-nowrap text-coal transition-colors hover:bg-flame2 hover:no-underline focus-visible:outline-flame">Запросить расчет</a>
        <details class="group relative lg:hidden" @click="handleMenuClick">
          <summary class="flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-bold text-coal [&::-webkit-details-marker]:hidden">Меню <SiteIcon name="chevron" class="size-3 group-open:rotate-180" /></summary>
          <nav class="absolute inset-x-0 top-full max-h-[75dvh] overflow-auto border-y border-rail bg-white px-5 py-3 text-coal" aria-label="Мобильное меню">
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
