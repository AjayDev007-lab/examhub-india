const API_BASE = "";

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "same-origin",
  });

  if (!res.ok) {
    let errorDetail = `Request failed with status ${res.status}`;
    try {
      const errJson = await res.json();
      const detail = errJson.detail ?? errJson.error;
      if (typeof detail === "string") errorDetail = detail;
      else if (Array.isArray(detail)) {
        const messages = detail.map((item: { msg?: unknown }) =>
          typeof item?.msg === "string" ? item.msg : ""
        ).filter(Boolean);
        if (messages.length) errorDetail = messages.join(" ");
      }
    } catch (_) {}
    throw new Error(errorDetail);
  }

  return res.json();
}

export function getFileUrl(path: string): string {
  if (!path) return "#";
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path}`;
}
