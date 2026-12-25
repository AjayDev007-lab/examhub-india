/** Server-side URL for the FastAPI service.
 *
 * BACKEND_URL is the production override. The fallback keeps existing Vercel
 * deployments working when that server-only variable was omitted.
 */
const DEFAULT_BACKEND_URL = "https://examhub-api-service.vercel.app";

export function getBackendUrl(): string {
  return (process.env.BACKEND_URL?.trim() || DEFAULT_BACKEND_URL).replace(/\/+$/, "");
}
