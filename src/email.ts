/* Order emails through EmailJS's REST API (no server needed).
   Keys come from .env (see .env.example). Without them, orders are still saved; only the emails are skipped. */
const cfg = {
  key: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
  service: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  customer: import.meta.env.VITE_EMAILJS_CUSTOMER_TEMPLATE,
  owner: import.meta.env.VITE_EMAILJS_OWNER_TEMPLATE,
};

export const emailConfigured = Boolean(cfg.key && cfg.service && (cfg.customer || cfg.owner));

async function send(template: string, params: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: cfg.service, template_id: template, user_id: cfg.key, template_params: params }),
    });
    if (!res.ok) console.error('EmailJS', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('EmailJS', err);
    return false;
  }
}

/* Variables available in both EmailJS templates:
   {{order_id}} {{product}} {{price}} {{quantity}} {{total}} {{customer_name}} {{customer_email}}
   {{customer_mobile}} {{address}} {{note}} {{product_text}}
   {{first_name}} {{product_image}} {{site_url}} {{order_date}} {{customer_wa}} (mobile digits only) */
export async function sendOrderEmails(params: Record<string, string>): Promise<{ customer: boolean; owner: boolean }> {
  if (!emailConfigured) return { customer: false, owner: false };
  const [customer, owner] = await Promise.all([
    cfg.customer ? send(cfg.customer, params) : Promise.resolve(false),
    cfg.owner ? send(cfg.owner, params) : Promise.resolve(false),
  ]);
  return { customer, owner };
}
