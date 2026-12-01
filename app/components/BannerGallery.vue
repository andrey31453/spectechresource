<script setup lang="ts">
import type { BannerSlide } from "~/types/banners";
const props = withDefaults(defineProps<{ slides: BannerSlide[]; home?: boolean; preview?: boolean }>(), { home: false, preview: false });
const active = ref(0);
const hovered = ref(false);
const focused = ref(false);
const paused = ref(false);
const hidden = ref(false);
const reduced = ref(false);
const slide = computed(() => props.slides[active.value]);
const root = ref<HTMLElement>();
const { open } = useLeadDrawer();
let timer: ReturnType<typeof setInterval> | undefined;
let media: MediaQueryList | undefined;
const blocked = computed(() => props.preview || props.slides.length < 2 || hovered.value || focused.value || paused.value || hidden.value || reduced.value);
function stop() { if (timer) clearInterval(timer); timer = undefined; }
function sync() { stop(); if (!blocked.value) timer = setInterval(() => move(1), 7000); }
function move(direction: number) { if (props.slides.length) active.value = (active.value + direction + props.slides.length) % props.slides.length; }
function selectSlide(index: number) { active.value = index; paused.value = true; }
function visibility() { hidden.value = document.hidden; }
function motion() { reduced.value = media?.matches ?? false; }
function focusOut(event: FocusEvent) { focused.value = event.relatedTarget instanceof Node && !!root.value?.contains(event.relatedTarget); }
watch(blocked, sync);
watch(() => props.slides.map((item) => item.id).join(","), () => { active.value = 0; if (import.meta.client) sync(); });
onMounted(() => { media = window.matchMedia("(prefers-reduced-motion: reduce)"); motion(); visibility(); media.addEventListener("change", motion); document.addEventListener("visibilitychange", visibility); sync(); });
onBeforeUnmount(() => { stop(); media?.removeEventListener("change", motion); document.removeEventListener("visibilitychange", visibility); });
</script>

<template>
  <section v-if="slide" ref="root" data-banner-gallery class="group relative isolate overflow-hidden bg-night text-snow" aria-roledescription="карусель" aria-label="Предложения" @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="focusOut">
    <h1 v-if="home" class="sr-only">Аренда спецтехники</h1>
    <div class="relative flex h-[min(22.3005vw,428.17px)] flex-col overflow-hidden max-lg:h-auto max-lg:min-h-[400px] max-lg:justify-center max-lg:py-12 max-[600px]:min-h-0 max-[600px]:pt-0! max-[600px]:pb-16!" :class="home ? '' : 'max-lg:pt-8 max-[600px]:pt-0'">
      <img :src="slide.image" alt="" aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center max-[600px]:static max-[600px]:h-[220px] max-[600px]:w-full" fetchpriority="high">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 opacity-80 max-[600px]:hidden bg-[linear-gradient(90deg,rgba(60,56,53,1)_0%,rgba(216,218,220,0)_78.125%,rgba(216,218,220,0)_100%)] mix-blend-multiply" />
      <div class="relative z-1 w-full [padding-inline:clamp(20px,5.479vw,105.2px)] lg:pt-[min(3.0083vw,57.76px)] lg:[&_h2_strong]:relative lg:[&_h2_strong]:top-[min(0.1823vw,3.5px)] lg:[&_h2_b]:relative lg:[&_h2_b]:top-[min(0.1823vw,3.5px)] [&>div>button]:whitespace-nowrap [&>div>button]:[overflow-wrap:normal] lg:[&>div>button]:px-[min(1.1458vw,22px)] max-lg:[&_p]:max-w-full! max-[600px]:pt-6 max-[600px]:[&>div]:max-w-full!">
        <div class="min-w-0 max-w-[min(44.7917vw,860px)] [overflow-wrap:anywhere] max-lg:max-w-[65%] max-[600px]:max-w-full [&_h2]:m-0 [&_h2]:text-[clamp(32px,3.30257vw,63.4093px)] [&_h2]:font-bold [&_h2]:leading-none [&_h2]:tracking-normal [&_h2]:uppercase [&_h2]:text-white [&_h2_strong]:block [&_h2_strong]:text-[0.829407em] [&_h2_strong]:font-bold [&_h2_strong]:text-[#FFDD00] lg:[&_h2_strong]:-mt-[min(0.2266vw,4.35px)] [&_h2_b]:block [&_h2_b]:text-[0.829407em] [&_h2_b]:font-bold [&_h2_b]:text-[#FFDD00] lg:[&_h2_b]:-mt-[min(0.2266vw,4.35px)] [&_h3]:text-lg [&_h3]:uppercase [&_h3]:text-flame [&_p]:mt-6 [&_p]:mb-0 [&_p]:max-w-[min(23.4375vw,450px)] max-lg:[&_p]:max-w-full lg:[&_p]:mt-[min(1.6406vw,31.5px)] lg:[&_p]:ml-[min(0.1589vw,3.05px)] [&_p]:text-[clamp(17px,1.62766vw,31.2511px)] [&_p]:font-medium [&_p]:leading-[1.2] [&_p]:text-white [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-flame [&_a]:underline">
          <template v-for="(part, index) in slide.parts" :key="`${slide.id}-${index}`">
            <div v-if="part.kind === 'html'" v-html="part.html" />
            <span v-else-if="part.kind === 'badge'" class="inline-flex max-w-full items-center rounded-full border border-flame/70 bg-flame/15 px-3 py-1 text-xs font-extrabold tracking-wide text-flame uppercase">{{ part.label }}</span>
            <button v-else type="button" :disabled="preview" class="mt-6 inline-flex min-h-[45px] max-w-full items-center justify-center rounded-[20px] bg-flame [padding-inline:clamp(16px,1.3646vw,26.2px)] text-[clamp(15px,1.37443vw,26.389px)] leading-none font-medium text-[#333333] transition-colors hover:bg-flame2 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-flame disabled:cursor-not-allowed disabled:opacity-70 lg:mt-[min(1.4115vw,27.1px)] lg:ml-[min(0.25vw,4.8px)] lg:min-h-[max(32px,min(2.34375vw,45px))] lg:max-w-[min(19.375vw,372px)]" @click="open({ sourceLabel: `Баннер: ${slide.title}`, sourceButton: part.label })">{{ part.label }}</button>
          </template>
        </div>
      </div>
    </div>
    <div v-if="slides.length > 1" class="absolute inset-x-0 bottom-0 z-2 flex items-center justify-center" data-banner-controls>
      <button v-for="(item, index) in slides" :key="item.id" type="button" :aria-label="`Слайд ${index + 1}: ${item.title}`" :aria-current="active === index ? 'true' : undefined" class="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-flame" @click="selectSlide(index)"><span class="size-2.5 rounded-full border border-snow/60" :class="active === index ? 'border-flame bg-flame' : 'bg-snow/25'" /></button>
    </div>
    <template v-if="slides.length > 1">
      <button type="button" aria-label="Предыдущий слайд" class="pointer-events-none absolute top-1/2 left-1 z-10 flex size-12 -translate-y-1/2 items-center justify-center bg-transparent text-flame opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame md:left-3" data-banner-prev @click="move(-1)"><svg aria-hidden="true" viewBox="0 0 24 40" class="h-9 w-6 fill-none stroke-current drop-shadow-[0_2px_6px_rgba(0,0,0,.65)]" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter"><path d="M19 5 5 20l14 15" /></svg></button>
      <button type="button" aria-label="Следующий слайд" class="pointer-events-none absolute top-1/2 right-1 z-10 flex size-12 -translate-y-1/2 items-center justify-center bg-transparent text-flame opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame md:right-3" data-banner-next @click="move(1)"><svg aria-hidden="true" viewBox="0 0 24 40" class="h-9 w-6 fill-none stroke-current drop-shadow-[0_2px_6px_rgba(0,0,0,.65)]" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter"><path d="m5 5 14 15L5 35" /></svg></button>
    </template>
  </section>
</template>
