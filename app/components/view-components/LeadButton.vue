<script setup lang="ts">
/**
 * Кнопка заявки (`[lead-button:Рассчитать стоимость]`). Листовой шорткод: короткий текст без тела.
 * `preview` отключает кнопку в предпросмотре баннера, `sourceLabel` — подпись источника для формы.
 */
withDefaults(defineProps<{ data: { label: string }; preview?: boolean; sourceLabel?: string }>(), {
  preview: false,
  sourceLabel: "Кнопка",
});

const { open } = useLeadDrawer();
</script>

<template>
  <button
    type="button"
    :disabled="preview"
    class="btn-skew mt-6 inline-flex min-h-11 max-w-full items-center justify-center rounded-none bg-flame [padding-inline:50px] text-[clamp(13px,0.95vw,16px)] leading-none [font-family:var(--font-logo)] font-black italic text-carbon transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-70 lg:mt-[min(1.4115vw,27.1px)] lg:ml-[min(0.25vw,4.8px)]"
    @click="open({ sourceLabel, sourceButton: data.label })"
  >
    {{ data.label }}
  </button>
</template>
