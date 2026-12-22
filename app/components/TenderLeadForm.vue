<script setup lang="ts">
import type { FetchError } from "ofetch";
import { nextTick, ref } from "vue";
import { safeParse } from "valibot";
import {
  LEAD_REQUEST_TYPES,
  LEAD_REQUEST_TYPE_LABELS,
  LeadSchema,
  toLeadFieldErrors,
} from "#shared/schemas/leads";
import { buildLeadPayload, createRequestId } from "~/mail-form/payload";
import { readLeadPageContext, type LeadSourceContext } from "~/utils/lead-source";

/**
 * Форма запроса по закупке (страница `/zakupki`). Обязательны тип запроса,
 * организация и рабочий e-mail; телефон — необязательный, но удобный для связи.
 * Валидация — та же схема, что у `POST /api/leads` (`place: "tender"`).
 */
const props = withDefaults(
  defineProps<{
    source?: LeadSourceContext;
    submitLabel?: string;
    /** Телефон для запасного пути, если отправка не удалась. */
    phone?: string | null;
  }>(),
  {
    source: undefined,
    submitLabel: "Направить запрос",
    phone: null,
  },
);

type LeadErrorPayload = {
  message?: string;
  data?: { errors?: Array<{ field: string; message: string }> };
};

const route = useRoute();

const formEl = ref<HTMLFormElement | null>(null);
const requestType = ref("");
const organization = ref("");
const emailInput = ref("");
const phoneInput = ref("");
const purchaseRef = ref("");
const responseDeadline = ref("");
const comment = ref("");
const consent = ref(false);
const honeypot = ref("");
const requestId = ref(createRequestId());

const errors = ref<Record<string, string>>({});
const formError = ref<string | null>(null);
const pending = ref(false);
const sent = ref(false);

const typeOptions = LEAD_REQUEST_TYPES.map((value) => ({
  value,
  label: LEAD_REQUEST_TYPE_LABELS[value],
}));

const fieldClass =
  "mt-1 w-full rounded-field border bg-surface px-3 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-brand focus:outline-none";
const errorClass = "mt-1 block text-xs text-red-600";

function clearError(field: string) {
  if (!errors.value[field]) return;

  errors.value = Object.fromEntries(
    Object.entries(errors.value).filter(([key]) => key !== field),
  );
}

function applyErrors(issues: Array<{ field: string; message: string }>) {
  const next: Record<string, string> = {};

  for (const issue of issues) {
    if (issue.field === "_form") {
      formError.value = issue.message;
    } else {
      next[issue.field] = issue.message;
    }
  }

  errors.value = next;
  void nextTick(() => formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

function handleError(error: unknown) {
  const fetchError = error as FetchError<LeadErrorPayload>;
  const issues = fetchError.data?.data?.errors ?? [];

  if (fetchError.statusCode === 400 && issues.length) {
    applyErrors(issues);
    return;
  }

  if (fetchError.statusCode === 429) {
    formError.value =
      fetchError.data?.message ?? "Слишком много запросов с этого адреса. Позвоните нам.";
    return;
  }

  formError.value = "Не удалось отправить запрос. Позвоните нам или попробуйте ещё раз.";
}

async function submit() {
  if (pending.value) return;

  errors.value = {};
  formError.value = null;

  const source = props.source ?? readLeadPageContext();
  const payload = buildLeadPayload({
    place: "tender",
    name: "",
    phone: phoneInput.value,
    email: emailInput.value,
    comment: comment.value,
    consent: consent.value,
    pageUrl: source.pageUrl ?? window.location.href,
    sourceLabel: source.sourceLabel ?? "Закупки",
    sourceButton: source.sourceButton ?? props.submitLabel,
    requestId: requestId.value,
    requestType: requestType.value,
    organization: organization.value,
    purchaseRef: purchaseRef.value,
    responseDeadline: responseDeadline.value,
    honeypot: honeypot.value,
    pageTitle: source.pageTitle ?? document.title,
    referer: document.referrer,
    query: route.query,
  });

  const parsed = safeParse(LeadSchema, payload);
  if (!parsed.success) {
    applyErrors(toLeadFieldErrors(parsed.issues));
    return;
  }

  pending.value = true;

  try {
    await $fetch("/api/leads", { method: "POST", body: parsed.output });
    sent.value = true;
    requestId.value = createRequestId();
  } catch (error) {
    handleError(error);
  } finally {
    pending.value = false;
  }
}

function resetForm() {
  requestType.value = "";
  organization.value = "";
  emailInput.value = "";
  phoneInput.value = "";
  purchaseRef.value = "";
  responseDeadline.value = "";
  comment.value = "";
  consent.value = false;
  honeypot.value = "";
  errors.value = {};
  formError.value = null;
  requestId.value = createRequestId();
  sent.value = false;

  void nextTick(() => formEl.value?.querySelector<HTMLInputElement>("input")?.focus());
}
</script>

<template>
  <form
    id="tender-form"
    ref="formEl"
    class="relative scroll-mt-24 rounded-card border border-light bg-surface p-5 shadow-card sm:p-6"
    novalidate
    @submit.prevent="submit"
  >
    <div v-if="sent" role="status" class="flex flex-col items-start gap-3">
      <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft text-brand">
        <SiteIcon name="check" class="h-5 w-5" />
      </span>
      <p class="text-[clamp(1.1rem,2vw,1.35rem)] font-bold text-ink">Запрос отправлен</p>
      <p class="text-sm leading-relaxed text-muted">
        Ответим на рабочий e-mail в срок, указанный в запросе.
        <template v-if="phone">
          Если вопрос срочный —
          <a :href="telHref(phone)" class="font-semibold text-brand">{{ phone }}</a>.
        </template>
      </p>
      <SiteButton type="button" @click="resetForm">
        Отправить ещё один запрос
      </SiteButton>
    </div>

    <template v-else>
      <div class="mt-0 grid gap-4">
        <label class="block">
          <span class="text-xs font-semibold text-muted">Тип запроса</span>
          <div class="relative">
            <select
              id="tender-request-type"
              v-model="requestType"
              name="requestType"
              :class="[fieldClass, 'appearance-none border-light pr-10', errors.requestType ? 'border-red-500' : '']"
              :aria-invalid="Boolean(errors.requestType)"
              :aria-describedby="errors.requestType ? 'tender-request-type-error' : undefined"
              @change="clearError('requestType')"
            >
              <option value="">Выберите тип запроса</option>
              <option v-for="option in typeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
            <span aria-hidden="true" class="lead-select-chevron pointer-events-none absolute top-1/2 right-3.5 size-0 -translate-y-1/2 border-x-[5px] border-t-[6px] border-x-transparent border-t-current text-ash" />
          </div>
          <span
            v-if="errors.requestType"
            id="tender-request-type-error"
            :class="errorClass"
            role="alert"
          >
            {{ errors.requestType }}
          </span>
        </label>

        <label class="block">
          <span class="text-xs font-semibold text-muted">Организация</span>
          <input
            id="tender-organization"
            v-model="organization"
            type="text"
            name="organization"
            autocomplete="organization"
            placeholder="ООО «Название»"
            :class="[fieldClass, errors.organization ? 'border-red-500' : 'border-light']"
            :aria-invalid="Boolean(errors.organization)"
            :aria-describedby="errors.organization ? 'tender-organization-error' : undefined"
            @input="clearError('organization')"
          >
          <span v-if="errors.organization" id="tender-organization-error" :class="errorClass" role="alert">
            {{ errors.organization }}
          </span>
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="text-xs font-semibold text-muted">Рабочий e-mail</span>
            <input
              id="tender-email"
              v-model="emailInput"
              type="email"
              name="email"
              autocomplete="email"
              placeholder="name@company.ru"
              :class="[fieldClass, errors.email ? 'border-red-500' : 'border-light']"
              :aria-invalid="Boolean(errors.email)"
              :aria-describedby="errors.email ? 'tender-email-error' : undefined"
              @input="clearError('email')"
            >
            <span v-if="errors.email" id="tender-email-error" :class="errorClass" role="alert">
              {{ errors.email }}
            </span>
          </label>

          <label class="block">
            <span class="text-xs font-semibold text-muted">Телефон (необязательно)</span>
            <input
              id="tender-phone"
              v-model="phoneInput"
              type="tel"
              name="phone"
              autocomplete="tel"
              inputmode="tel"
              placeholder="+7 (999) 123-45-67"
              :class="[fieldClass, errors.phone ? 'border-red-500' : 'border-light']"
              :aria-invalid="Boolean(errors.phone)"
              :aria-describedby="errors.phone ? 'tender-phone-error' : undefined"
              @input="clearError('phone')"
            >
            <span v-if="errors.phone" id="tender-phone-error" :class="errorClass" role="alert">
              {{ errors.phone }}
            </span>
          </label>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="text-xs font-semibold text-muted">Номер или ссылка на закупку</span>
            <input
              id="tender-purchase"
              v-model="purchaseRef"
              type="text"
              name="purchaseRef"
              placeholder="№ 0123456789 или адрес извещения"
              :class="[fieldClass, errors.purchaseRef ? 'border-red-500' : 'border-light']"
              :aria-invalid="Boolean(errors.purchaseRef)"
              :aria-describedby="errors.purchaseRef ? 'tender-purchase-error' : undefined"
              @input="clearError('purchaseRef')"
            >
            <span v-if="errors.purchaseRef" id="tender-purchase-error" :class="errorClass" role="alert">
              {{ errors.purchaseRef }}
            </span>
          </label>

          <label class="block">
            <span class="text-xs font-semibold text-muted">Срок ответа</span>
            <input
              id="tender-deadline"
              v-model="responseDeadline"
              type="date"
              name="responseDeadline"
              :class="[fieldClass, errors.responseDeadline ? 'border-red-500' : 'border-light']"
              :aria-invalid="Boolean(errors.responseDeadline)"
              :aria-describedby="errors.responseDeadline ? 'tender-deadline-error' : undefined"
              @input="clearError('responseDeadline')"
            >
            <span v-if="errors.responseDeadline" id="tender-deadline-error" :class="errorClass" role="alert">
              {{ errors.responseDeadline }}
            </span>
          </label>
        </div>

        <label class="block">
          <span class="text-xs font-semibold text-muted">Комментарий (необязательно)</span>
          <textarea
            id="tender-comment"
            v-model="comment"
            name="comment"
            rows="3"
            placeholder="Объект, адреса, объём и период работ, требования к технике"
            :class="[fieldClass, errors.comment ? 'border-red-500' : 'border-light']"
            :aria-invalid="Boolean(errors.comment)"
            :aria-describedby="errors.comment ? 'tender-comment-error' : undefined"
            @input="clearError('comment')"
          />
          <span v-if="errors.comment" id="tender-comment-error" :class="errorClass" role="alert">
            {{ errors.comment }}
          </span>
        </label>

        <div>
          <label class="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
            <input
              v-model="consent"
              type="checkbox"
              name="consent"
              class="mt-0.5 h-6 w-6 shrink-0 rounded border-light accent-brand"
              :aria-invalid="Boolean(errors.consent)"
              :aria-describedby="errors.consent ? 'tender-consent-error' : undefined"
            >
            <span>
              Согласен на обработку персональных данных по
              <NuxtLink
                to="/politika-obrabotki-personalnyh-dannyh"
                class="inline-flex min-h-6 items-center text-brand underline underline-offset-2 hover:text-brand-dark"
                >политике</NuxtLink
              >
            </span>
          </label>
          <span v-if="errors.consent" id="tender-consent-error" :class="errorClass" role="alert">
            {{ errors.consent }}
          </span>
        </div>

        <label
          class="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
          aria-hidden="true"
        >
          <span>Не заполняйте это поле</span>
          <input v-model="honeypot" type="text" name="honeypot" tabindex="-1" autocomplete="off" >
        </label>
      </div>

      <p
        v-if="formError"
        class="mt-4 rounded-field border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700"
        role="alert"
      >
        {{ formError }}
        <template v-if="phone">
          Позвоните:
          <a :href="telHref(phone)" class="font-semibold underline">{{ phone }}</a>.
        </template>
      </p>

      <SiteButton
        type="submit"
        variant="primary"
        tone="dark"
        class="mt-5 w-full"
        :disabled="pending"
      >
        {{ pending ? "Отправляем…" : submitLabel }}
      </SiteButton>
    </template>
  </form>
</template>
