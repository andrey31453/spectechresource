export type BannerScope = "home" | "category" | "page";
export type BannerBlock = { kind: "markdown"; text: string } | { kind: "button" | "badge"; label: string };

/** Кнопка задаётся только отдельной строкой, никакой исполняемой разметки. */
export function parseBannerContent(content: string): BannerBlock[] {
  const blocks: BannerBlock[] = [];
  let lines: string[] = [];
  const flush = () => {
    const text = lines.join("\n").trim();
    if (text) blocks.push({ kind: "markdown", text });
    lines = [];
  };
  for (const line of content.replace(/\r\n/g, "\n").split("\n")) {
    const button = /^\[(lead-button|badge):([^\n\x5b\x5d]{1,80})\]$/.exec(line.trim());
    if (button?.[2]?.trim()) {
      flush();
      blocks.push({ kind: button[1] === "badge" ? "badge" : "button", label: button[2].trim() });
    } else lines.push(line);
  }
  flush();
  return blocks;
}

export function validBannerContent(content: string): boolean {
  const rest = content.replace(/^\s*\[(lead-button|badge):([^\n\x5b\x5d]{1,80})\]\s*$/gm, (_, kind: string, label: string) => label.trim() ? "" : `[${kind}:`);
  return !rest.includes("[lead-button") && !rest.includes("[badge");
}

export function isBannerImageUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return !/[\s\\<>"']/.test(url);
  try { const parsed = new URL(url); return ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password; } catch { return false; }
}