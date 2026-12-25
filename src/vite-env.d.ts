/// <reference types="vite/client" />

interface ImportMetaEnv {
  /* EmailJS (order emails). Put the values in a .env file; see .env.example */
  readonly VITE_EMAILJS_PUBLIC_KEY?: string;
  readonly VITE_EMAILJS_SERVICE_ID?: string;
  readonly VITE_EMAILJS_CUSTOMER_TEMPLATE?: string;
  readonly VITE_EMAILJS_OWNER_TEMPLATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
