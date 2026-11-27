/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly BASE_URL: string;
}

declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;

interface ImportMeta {
  readonly env: ImportMetaEnv;
}