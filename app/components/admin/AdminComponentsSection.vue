<script setup lang="ts">
import { getViewComponent, VIEW_COMPONENT_LIST } from "#shared/view-components";
import { parseShortcodes, type ContentPart } from "#shared/utils/shortcodes";

/**
 * Вкладка «Компоненты»: список вью-компонентов из реестра, их поля, подблоки, пример вставки
 * и живой предпросмотр. Список строится из `shared/view-components`, поэтому новый компонент
 * появляется здесь автоматически.
 */
const components = VIEW_COMPONENT_LIST;
const copied = ref<string | null>(null);

/** Пример → части для предпросмотра: так же, как на сайте (текст не выводим, только компонент). */
function previewParts(example: string): ContentPart[] {
  const parts: ContentPart[] = [];

  try {
    for (const node of parseShortcodes(example)) {
      if (node.kind === "text") continue;
      const definition = getViewComponent(node.name);
      if (!definition) continue;
      const parsed = definition.kind === "block"
        ? definition.parseBlock(node.attrs, node.body)
        : definition.parseLeaf(node.value);
      if (parsed.ok) parts.push({ kind: "component", name: node.name, data: parsed.data });
    }
  } catch {
    return [];
  }

  return parts;
}

async function copy(example: string, name: string) {
  if (!import.meta.client) return;
  try {
    await navigator.clipboard.writeText(example);
    copied.value = name;
  } catch {
    copied.value = null;
  }
}
</script>

<template>
  <div class="admin-subcard">
    <div class="admin-subcard__head">
      <div>
        <h2 class="admin-subcard__title">Компоненты</h2>
        <p class="admin-page__lead">
          Готовые блоки для вставки в тексты страниц и категорий. Скопируйте пример и замените данные.
          Компоненты подгружаются на сайте лениво — их количество не влияет на загрузку страницы.
        </p>
      </div>
    </div>

    <article v-for="component in components" :key="component.name" class="admin-form__section">
      <h3 class="admin-subcard__title">{{ component.title }} <code>{{ component.name }}</code></h3>
      <p class="admin-page__lead">{{ component.summary }}</p>
      <p class="muted">
        Форма записи:
        <code>{{ component.kind === "leaf" ? `[${component.name}:значение]` : `[[${component.name} …]] … [[/${component.name}]]` }}</code>
      </p>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Строка</th>
              <th>Обязательно</th>
              <th>Назначение</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="field in component.fields" :key="field.key">
              <td><code>{{ field.key }}:</code></td>
              <td>{{ field.required ? "да" : "нет" }}</td>
              <td>{{ field.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-for="block in component.blocks" :key="block.name" class="admin-notice">
        <strong>Подблок <code>[[{{ block.name }} …]]</code></strong> — {{ block.description }}
        <div class="muted">Атрибуты: {{ block.attrs }}</div>
      </div>

      <div class="admin-subcard__head">
        <h4>Пример вставки</h4>
        <button type="button" class="button button--ghost button--small" @click="copy(component.example, component.name)">
          {{ copied === component.name ? "Скопировано" : "Скопировать пример" }}
        </button>
      </div>
      <pre class="admin-content-code">{{ component.example }}</pre>

      <h4>Как выглядит на сайте</h4>
      <ClientOnly>
        <ShortcodeContent :parts="previewParts(component.example)" />
      </ClientOnly>
    </article>
  </div>
</template>

<style scoped>
.admin-content-code {
  margin: 0 0 20px;
  padding: 16px;
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: var(--radius-field);
  background: var(--bg-soft);
  font-size: 0.85rem;
  line-height: 1.6;
  white-space: pre;
}
</style>
