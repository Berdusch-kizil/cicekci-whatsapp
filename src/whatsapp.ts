import { config } from "./config";
import { formatPrice } from "./format";

export function buildContactUrl(message: string): string {
  return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export interface OrderInfo {
  name: string;
  price: number;
  size?: string;
  note?: string;
}

export function buildOrderMessage({ name, price, size, note }: OrderInfo): string {
  const lines = ["Merhaba, sipariş vermek istiyorum:", "", `Ürün: ${name}`];
  if (size) lines.push(`Boy: ${size}`);
  lines.push(`Tutar: ${formatPrice(price)}`);
  if (note?.trim()) lines.push(`Kart notu: ${note.trim()}`);
  lines.push("", "Teslimat adresi ve saati:");
  return lines.join("\n");
}

export function buildOrderUrl(info: OrderInfo): string {
  return buildContactUrl(buildOrderMessage(info));
}
