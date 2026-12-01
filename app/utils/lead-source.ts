export interface LeadSourceContext {
  pageUrl?: string;
  pageTitle?: string;
  sourceLabel?: string;
  sourceButton?: string;
  /** Категория каталога, к которой относится заявка. */
  categorySlug?: string;
  /** Товар каталога, к которому относится заявка. */
  productId?: string;
  /** Человекочитаемая подпись выбранной техники. */
  categoryLabel?: string;
}

/** Карточка важнее страницы; значения не зависят от предыдущего открытия. */
export function buildLeadSource(page: LeadSourceContext, trigger: LeadSourceContext = {}): LeadSourceContext {
  const context = { ...page, ...trigger };
  const label = context.categoryLabel?.trim();
  return {
    ...context,
    sourceLabel: context.productId && label
      ? `Товар: ${label}`
      : context.categorySlug && label
        ? `Категория: ${label}`
        : context.sourceLabel,
  };
}

export function readLeadPageContext(): LeadSourceContext {
  if (typeof document === "undefined") return {};
  const page = document.querySelector<HTMLElement>("[data-lead-page]");
  return buildLeadSource({
    pageUrl: window.location.href,
    pageTitle: document.title,
    sourceLabel: window.location.pathname === "/"
      ? "Главная страница"
      : document.querySelector("h1")?.textContent?.trim() || document.title,
    categorySlug: page?.dataset.categorySlug || undefined,
    productId: page?.dataset.productId || undefined,
    categoryLabel: page?.dataset.categoryLabel || undefined,
  });
}
