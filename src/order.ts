/* Buying a project: price formatting and the WhatsApp order message. */

/* orders go to this WhatsApp number (country code, no +) */
export const ORDER_WHATSAPP = '919442879062';

export const formatINR = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

/* Firestore "Price" may be a number or a string like "4,999" */
export function parsePrice(v: unknown): number | null {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export const whatsappUrl = (text: string) =>
  `https://wa.me/${ORDER_WHATSAPP}?text=${encodeURIComponent(text)}`;
