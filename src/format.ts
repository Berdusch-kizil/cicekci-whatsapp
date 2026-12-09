const NBSP = " ";

export function formatPrice(value: number): string {
  return `${value.toLocaleString("tr-TR")}${NBSP}₺`;
}

export function roundPrice(value: number): number {
  return Math.round(value / 10) * 10;
}

export function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
