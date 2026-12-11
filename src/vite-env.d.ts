/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AI_MODE?: string;
  readonly VITE_ADAPTION_API_URL?: string;
  readonly VITE_ADAPTION_API_KEY?: string;
  readonly VITE_ADAPTION_API_TIMEOUT_MS?: string;
  readonly VITE_MEDIAPIPE_WASM_URL?: string;
  readonly VITE_MEDIAPIPE_MODEL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
