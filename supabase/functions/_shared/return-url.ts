// Where Stripe may send the customer back to. Keep free of Deno-only imports so Vitest can load it.
// A new domain for the app must be added here, or checkout and the billing portal reject it.
const PROJECT_ID = "45868064-11de-4379-aec5-5adb8dbd2175";

const ALLOWED_HOSTS = new Set([
  "getragify.com",
  "www.getragify.com",
  "llm-ragificar.lovable.app",
  "preview--llm-ragificar.lovable.app",
]);

const PREVIEW_HOSTS = [
  new RegExp(`^id-preview(-[a-z0-9]+)?--${PROJECT_ID}\\.lovable\\.app$`),
  new RegExp(`^${PROJECT_ID}\\.lovableproject\\.com$`),
];

export function isAllowedReturnUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2000) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (url.protocol === "http:") return host === "localhost" || host === "127.0.0.1";
  if (url.protocol !== "https:") return false;
  return ALLOWED_HOSTS.has(host) || PREVIEW_HOSTS.some((re) => re.test(host));
}
