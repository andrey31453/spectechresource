<script setup lang="ts">
import { ADMIN_GUIDE, guideTabIndex } from "~/utils/admin-guide";

const activeIndex = ref(0);
const tabs = ref<HTMLButtonElement[]>([]);
function onKeydown(event: KeyboardEvent) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  activeIndex.value = guideTabIndex(activeIndex.value, event.key, ADMIN_GUIDE.length);
  tabs.value[activeIndex.value]?.focus();
}
</script>

<template>
  <section class="admin-guide" aria-labelledby="admin-guide-heading">
    <h2 id="admin-guide-heading">Инструкции для администратора</h2>
    <p>Выберите раздел. После сохранения проверяйте изменения на сайте; перед удалением внимательно читайте подтверждение.</p>
    <div class="admin-tabs" role="tablist" aria-label="Инструкции по разделам" @keydown="onKeydown">
      <button
        v-for="(guide, index) in ADMIN_GUIDE"
        :id="`guide-tab-${guide.id}`"
        :key="guide.id"
        ref="tabs"
        type="button"
        role="tab"
        :class="['admin-tab', { 'admin-tab--active': activeIndex === index }]"
        :aria-selected="activeIndex === index"
        :aria-controls="`guide-panel-${guide.id}`"
        :tabindex="activeIndex === index ? 0 : -1"
        @click="activeIndex = index"
      >{{ guide.title }}</button>
    </div>
    <section
      v-for="(guide, index) in ADMIN_GUIDE"
      v-show="activeIndex === index"
      :id="`guide-panel-${guide.id}`"
      :key="guide.id"
      role="tabpanel"
      :aria-labelledby="`guide-tab-${guide.id}`"
      tabindex="0"
      class="admin-guide__panel"
    >
      <h3>{{ guide.title }}: порядок работы</h3>
      <ol><li v-for="step in guide.steps" :key="step">{{ step }}</li></ol>
      <h3>Важно знать</h3>
      <ul><li v-for="note in guide.notes" :key="note">{{ note }}</li></ul>
      <div class="admin-guide__footer">
        <NuxtLink :to="guide.href" class="button button--ghost">Открыть раздел «{{ guide.title }}»</NuxtLink>
      </div>
    </section>
  </section>
</template>

<style scoped>
.admin-guide { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
.admin-guide h2 { margin: 0 0 12px; font-size: 1.25rem; }
.admin-guide > p { margin: 0 0 20px; }
.admin-guide h3 { margin: 20px 0 12px; font-size: 1.05rem; }
.admin-guide li { margin-bottom: 12px; line-height: 1.65; }
.admin-guide ol, .admin-guide ul { padding-left: 24px; }
.admin-guide .admin-tab { min-height: 44px; cursor: pointer; background-color: var(--bg); }
.admin-guide .admin-tab--active { background-color: var(--bg-soft); }
.admin-guide :focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }
.admin-guide__footer { margin-top: 24px; }
.admin-guide__footer .button { white-space: normal; }
</style>