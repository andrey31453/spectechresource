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
  <section v-if="slide" ref="root" data-banner-gallery class="group relative isolate overflow-hidden bg-[#edf6fc] text-ink" aria-roledescription="карусель" aria-label="Предложения" @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="focusOut">
    <h1 v-if="home" class="sr-only">Аренда спецтехники</h1>
    <div class="relative flex h-[400px] items-center overflow-hidden pb-10 max-[1000px]:h-[440px] max-[600px]:h-[500px] max-[600px]:items-start max-[600px]:pb-48" :class="home ? 'pt-[100px] max-[800px]:pt-[88px]' : 'pt-8'">
      <img :src="slide.image" alt="" aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full object-cover object-right max-[600px]:top-auto max-[600px]:h-[48%]" fetchpriority="high">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 max-[600px]:bg-[linear-gradient(180deg,#edf6fc_0%,#edf6fc_50%,#edf6fc00_68%)]" />
      <div class="relative z-1 mx-auto w-full max-w-site px-14 text-ink! md:px-16 [&_h2]:normal-case! [&_h2]:text-ink! [&_p]:text-ink!">
        <div class="max-h-full max-w-[42%] min-w-0 space-y-3 overflow-y-auto [overflow-wrap:anywhere] max-[1000px]:max-w-[48%] max-[600px]:max-w-full [&_h2]:m-0 [&_h2]:text-[clamp(28px,2.8vw,36px)] [&_h2]:font-black [&_h2]:leading-[1.06] [&_h2]:tracking-[-.025em] [&_h3]:text-lg [&_p]:my-2 [&_p]:text-[clamp(14px,1.25vw,16px)] [&_p]:font-semibold [&_p]:leading-snug [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">
          <template v-for="(part, index) in slide.parts" :key="`${slide.id}-${index}`">
            <div v-if="part.kind === 'html'" v-html="part.html" />
            <span v-else-if="part.kind === 'badge'" class="inline-flex max-w-full items-center rounded-full border border-white bg-[#d8edfb] px-3 py-1 text-xs font-extrabold text-[#125580]">{{ part.label }}</span>
            <button v-else type="button" :disabled="preview" class="min-h-11 rounded-lg border border-white/60 bg-[linear-gradient(#353a3d,#080b0d)] px-5 py-2 text-base font-bold text-white shadow-md hover:bg-none hover:bg-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-flame disabled:cursor-not-allowed" @click="open({ sourceLabel: `Баннер: ${slide.title}`, sourceButton: part.label })">{{ part.label }}</button>
          </template>
        </div>
      </div>
    </div>
    <div v-if="slides.length > 1" class="absolute inset-x-0 bottom-0 z-2 flex items-center justify-center" data-banner-controls>
      <button v-for="(item, index) in slides" :key="item.id" type="button" :aria-label="`Слайд ${index + 1}: ${item.title}`" :aria-current="active === index ? 'true' : undefined" class="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ember" @click="selectSlide(index)"><span class="size-2.5 rounded-full border border-ink/50" :class="active === index ? 'bg-flame' : 'bg-white'" /></button>
    </div>
    <template v-if="slides.length > 1">
      <button type="button" aria-label="Предыдущий слайд" class="pointer-events-none absolute top-1/2 left-1 z-10 flex size-12 -translate-y-1/2 items-center justify-center bg-transparent text-flame opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember md:left-3" data-banner-prev @click="move(-1)"><svg aria-hidden="true" viewBox="0 0 24 40" class="h-9 w-6 fill-none stroke-current" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter"><path d="M19 5 5 20l14 15" /></svg></button>
      <button type="button" aria-label="Следующий слайд" class="pointer-events-none absolute top-1/2 right-1 z-10 flex size-12 -translate-y-1/2 items-center justify-center bg-transparent text-flame opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember md:right-3" data-banner-next @click="move(1)"><svg aria-hidden="true" viewBox="0 0 24 40" class="h-9 w-6 fill-none stroke-current" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter"><path d="m5 5 14 15L5 35" /></svg></button>
    </template>
  </section>
</template>