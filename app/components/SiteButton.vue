<script setup lang="ts">
import { NuxtLink } from "#components";

/**
 * Кнопка публичных страниц. Внутренние адреса — через NuxtLink (`to`),
 * внешние и `tel:` — обычной ссылкой (`href`), без адреса — `<button>`
 * (например, отправка формы).
 *
 * Стиль — из макета `docs/STR_site_2_Folder/STR_site_2.ai`: плоский жёлтый
 * параллелограмм #FFDC00 без скругления, тёмный текст #262626.
 * Шрифт и минимальная высота 44 px совпадают с кнопкой «Арендовать» каталога.
 * variant: `primary` — жёлтый акцент, `ghost` — рамка.
 * tone: `light` — на тёмном фоне, `dark` — на светлом, `on-brand` — на акцентной полосе.
 */
type Variant = "primary" | "ghost";
type Tone = "light" | "dark" | "on-brand";

const props = withDefaults(
  defineProps<{
    to?: string;
    href?: string;
    variant?: Variant;
    tone?: Tone;
    size?: "md" | "sm";
    withArrow?: boolean;
    type?: "button" | "submit";
  }>(),
  {
    to: undefined,
    href: undefined,
    variant: "primary",
    tone: "dark",
    size: "md",
    withArrow: false,
    type: "button",
  },
);

const base =
  "btn-skew inline-flex min-w-0 max-w-full items-center justify-center gap-2 rounded-none [font-family:var(--font-logo)] font-black italic leading-snug text-center transition-colors hover:no-underline focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none";

const experimentalVariants: Record<Variant, Record<Tone, string>> = {
  primary: {
    light:
      "border border-transparent bg-linear-to-br from-brand-bright via-brand to-brand-dark text-white shadow-[0_14px_32px_-16px_rgb(15_92_156/0.85)] hover:bg-none hover:bg-brand-dark",
    dark: "border border-transparent bg-linear-to-br from-brand-bright via-brand to-brand-dark text-white shadow-[0_14px_32px_-16px_rgb(15_92_156/0.85)] hover:bg-none hover:bg-brand-dark",
    "on-brand": "border border-transparent bg-white text-brand-dark hover:bg-brand-soft",
  },
  ghost: {
    light: "border border-white/30 text-snow hover:bg-white/10 hover:text-brand-light",
    dark: "border border-line text-ink hover:bg-brand-soft hover:text-brand-dark",
    "on-brand": "border border-white/50 text-white hover:bg-white/10",
  },
};

const variants: Record<Variant, Record<Tone, string>> = {
  primary: {
    light: "bg-flame text-carbon hover:bg-flame2 focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset",
    dark: "bg-flame text-carbon hover:bg-flame2 focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset",
    "on-brand": "bg-carbon text-white hover:bg-coal focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset",
  },
  ghost: {
    light: "bg-white/10 text-white hover:bg-white/20 hover:text-flame focus-visible:ring-2 focus-visible:ring-flame focus-visible:ring-inset",
    dark: "bg-[#e6e6e8] text-carbon hover:bg-canvas focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset",
    "on-brand": "bg-white text-carbon hover:bg-carbon hover:text-white focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset",
  },
};
const route = useRoute();

const sizes = {
  md: "min-h-11 px-[50px] py-3 text-[clamp(13px,0.95vw,16px)]",
  sm: "min-h-11 px-[50px] py-2 text-[13px]",
};

const classes = computed(() => [base, (/^\/index[56]$/.test(route.path) ? experimentalVariants : variants)[props.variant][props.tone], sizes[props.size]]);

/** Без `to` и `href` кнопка работает как `<button>` — например, `type="submit"` в форме. */
const tag = computed(() => {
  if (props.href) return "a";
  if (props.to) return NuxtLink;
  return "button";
});
</script>

<template>
  <component
    :is="tag"
    :href="props.href"
    :to="props.href ? undefined : props.to"
    :type="tag === 'button' ? props.type : undefined"
    :class="classes"
  >
    <slot />
    <SiteIcon v-if="withArrow" name="arrow" class="h-[1em] w-[1em] shrink-0" />
  </component>
</template>
