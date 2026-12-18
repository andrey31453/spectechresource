import { normalizePhone } from "#shared/utils/phone";

/** Телефон из настроек («+7 495 199-80-80») → ссылка tel:+74951998080. */
export function telHref(phone: string): string {
  return `tel:${normalizePhone(phone)}`;
}
