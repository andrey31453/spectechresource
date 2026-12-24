<script setup lang="ts">
const shell = "mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]";
const heading = "m-0! max-w-5xl text-[clamp(28px,3.8vw,64px)]! leading-[1.08]! font-medium! tracking-normal! normal-case! text-inherit! [overflow-wrap:anywhere]";
const copy = "m-0! max-w-[68ch] text-base! leading-[1.7]! text-inherit!";
const button = "btn-skew inline-flex! min-h-11! max-w-full items-center justify-center gap-3 rounded-none bg-flame px-[50px] py-3 text-center text-[clamp(13px,0.95vw,16px)]! leading-snug! font-black! italic text-carbon! no-underline! [font-family:var(--font-logo)] transition-none! hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none!";
const buttonMuted = "btn-skew inline-flex! min-h-11! max-w-full items-center justify-center gap-3 rounded-none bg-[#E6E6E8] px-[50px] py-3 text-center text-[clamp(13px,0.95vw,16px)]! leading-snug! font-black! italic text-carbon! no-underline! [font-family:var(--font-logo)] transition-none! hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none!";
</script>

<template>
  <section id="dokumenty" class="font-sans text-carbon" aria-labelledby="documents-title">
    <div :class="shell">
      <SectionKicker text="Документы" />
      <h2 id="documents-title" :class="heading">Условия аренды — в договоре</h2>
      <div class="mt-6 grid! gap-6 md:grid-cols-2">
        <p :class="copy">Предмет аренды, оплата и обязанности сторон фиксируются в договоре, а фактический объём работ — в закрывающих документах.</p>
        <p :class="copy">Нужны реквизиты для оформления? Данные компании и способы связи собраны в разделе «Контакты».</p>
      </div>
      <div class="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <a href="/kontakty" :class="button">Контакты и реквизиты</a>
        <a href="/documents/dogovor-arendy-tehniki-s-ekipazhem.docx" :class="buttonMuted">Скачать договор аренды</a>
        <a href="/documents/kartochka-kompanii.docx" :class="buttonMuted">Карточка компании</a>
      </div>
    </div>
  </section>
</template>
