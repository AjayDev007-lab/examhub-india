/** Server-side address of the ExamHub authentication API. */
export function authBackendUrl(): string {
  return (process.env.BACKEND_URL?.trim() || "https://examhub-api-service.vercel.app").replace(/\/+$/, "");
}
