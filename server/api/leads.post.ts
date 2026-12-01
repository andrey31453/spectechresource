import * as v from "valibot";
import { LeadSchema, toLeadFieldErrors } from "#shared/schemas/leads";
import { buildLeadCreateData, isDryRun, isUniqueViolation, toCrmLead } from "../utils/leads";
import { createLeadDelivery } from "../utils/leads-delivery";
import { hitRateLimit } from "../utils/rate-limit";
import { deliverLeadEmail } from "../mail-form/delivery";
import { mailConfigFromRuntime, sendLeadEmail } from "../mail-form/rusender";

/**
 * Приём заявки с сайта: валидация → запись в `Lead` → отправка в Битрикс24.
 * Заявка сначала сохраняется в БД, поэтому недоступная CRM не приводит к потере лида (ADR-5).
 */

/** 10 заявок с одного IP за 10 минут: реальным посетителям хватает с запасом. */
const RATE_LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 };

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);
  const parsed = v.safeParse(LeadSchema, body ?? {});

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Проверьте поля формы",
      data: { errors: toLeadFieldErrors(parsed.issues) },
    });
  }

  const input = parsed.output;

  // Ловушка для ботов: отвечаем как обычно, но заявку не создаём.
  if (input.honeypot) {
    setResponseStatus(event, 201);
    return { ok: true };
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? null;
  const limit = hitRateLimit(`leads:${ip ?? "unknown"}`, RATE_LIMIT);

  if (!limit.allowed) {
    setResponseHeader(event, "retry-after", limit.retryAfterSec);
    throw createError({
      statusCode: 429,
      statusMessage: "Too Many Requests",
      message: "Слишком много заявок с этого адреса. Позвоните нам или попробуйте позже.",
    });
  }

  const prisma = usePrisma();

  const category = input.categorySlug
    ? await prisma.category.findFirst({
        where: { slug: input.categorySlug, isPublished: true },
        select: { id: true, title: true },
      })
    : null;

  const product = input.productId
    ? await prisma.product.findFirst({
        where: { id: input.productId, categoryId: category?.id ?? "", isPublished: true, category: { isPublished: true } },
        select: { id: true },
      })
    : null;
  if (input.productId && !product) {
    throw createError({ statusCode: 400, message: "Товар недоступен или не относится к выбранной категории" });
  }

  const data = buildLeadCreateData(
    input,
    {
      ip,
      userAgent: getRequestHeader(event, "user-agent") ?? null,
      consentVersion: String(config.leadsConsentVersion),
    },
    { categoryId: category?.id ?? null, productId: product?.id ?? null },
  );

  let leadId: string;

  try {
    const lead = await prisma.lead.create({ data });
    leadId = lead.id;
  } catch (error) {
    // Повторная отправка той же формы (двойной клик, ретрай сети) — не ошибка для клиента.
    if (isUniqueViolation(error)) {
      setResponseStatus(event, 200);
      return { ok: true, duplicate: true };
    }
    throw error;
  }

  // Почтовая ошибка не отменяет сохранение заявки и не блокирует независимый канал CRM.
  try {
    const mail = mailConfigFromRuntime(config);
    await deliverLeadEmail({ id: leadId, crm: toCrmLead(data, category?.title ?? null) }, {
      send: (id, crm) => sendLeadEmail(id, crm, mail),
      update: (id, update) => prisma.lead.update({ where: { id }, data: update }),
    });
  } catch {
    console.warn(`[leads] заявка ${leadId}: результат email не сохранён; проверьте историю Rusender`);
  }

  const delivery = await createLeadDelivery(prisma, {
    webhookUrl: String(config.bitrix24WebhookUrl),
    dryRun: isDryRun(config.leadsDryRun),
  })({ id: leadId, crm: toCrmLead(data, category?.title ?? null) });

  if (!delivery.sent) {
    console.warn(
      `[leads] заявка ${leadId} сохранена, но в CRM не ушла: ${delivery.error ?? "режим без отправки"}`,
    );
  }

  setResponseStatus(event, 201);
  return { ok: true };
});
