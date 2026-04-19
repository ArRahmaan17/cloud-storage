// Disable SSR globally so the app works as an SPA.
// This is required for:
//   1. Tauri builds (adapter-static with SPA fallback)
//   2. Normal web builds also work fine with SSR disabled
//      since the Node adapter handles it at the server level.
export const ssr = false;
export const prerender = false;
