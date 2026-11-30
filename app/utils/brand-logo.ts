export function brandLogoSource(value: unknown): string | null {
  if (value === "logo-b") return null;
  return value === "logo-a" ? "/brand/logo-a.webp" : "/brand/logo-b.svg";
}