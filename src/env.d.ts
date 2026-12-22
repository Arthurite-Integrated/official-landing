/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_FESTIVE_CLAIM_URL?: string;
  readonly VITE_FESTIVE_START?: string;
  readonly VITE_FESTIVE_END?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
