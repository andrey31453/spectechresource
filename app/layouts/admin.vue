<script setup lang="ts">
/** Оболочка админки: без шапки и подвала сайта, но с закрытием от индексации. */
useSeoMeta({
  robots: "noindex, nofollow",
});

const route = useRoute();

// Каталог, товары, журнал заявок, настройки и редактор страниц — таблицы и формы в несколько колонок,
// им тесно в узкой колонке входа.
const wide = computed(
  () =>
    route.path.startsWith("/admin/catalog") ||
    route.path.startsWith("/admin/banners") ||
    route.path.startsWith("/admin/content") ||
    route.path.startsWith("/admin/leads") ||
    route.path.startsWith("/admin/pages") ||
    route.path.startsWith("/admin/settings"),
);
</script>

<template>
  <div class="admin-shell">
    <header class="admin-shell__bar">
      <NuxtLink to="/admin" class="admin-shell__brand inline-flex min-h-11 items-center gap-3"><SiteLogo class="size-10 shrink-0" /><span>СПЕЦТЕХРЕСУРС · админка</span></NuxtLink>
      <nav class="admin-shell__nav" aria-label="Разделы админки">
        <NuxtLink to="/admin/leads" class="admin-shell__link">Заявки</NuxtLink>
        <NuxtLink to="/admin/catalog" class="admin-shell__link">Каталог</NuxtLink>
        <NuxtLink to="/admin/catalog/products" class="admin-shell__link">Товары</NuxtLink>
        <NuxtLink to="/admin/content" class="admin-shell__link">Контент</NuxtLink>
        <NuxtLink to="/admin/banners" class="admin-shell__link">Баннеры</NuxtLink>
        <NuxtLink to="/admin/pages" class="admin-shell__link">Страницы</NuxtLink>
        <NuxtLink to="/admin/settings" class="admin-shell__link">Настройки</NuxtLink>
        <NuxtLink to="/" class="admin-shell__link">На сайт</NuxtLink>
      </nav>
    </header>

    <main :class="['admin-shell__main', { 'admin-shell__main--wide': wide }]">
      <slot />
    </main>
  </div>
</template>
