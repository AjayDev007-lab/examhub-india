const API_BASE = "";

function errorMessage(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value;
  if (Array.isArray(value)) {
    const messages = value.map((item) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return "";
      const field = Array.isArray(item.loc) ? item.loc.at(-1) : undefined;
      const message = typeof item.msg === "string" ? item.msg : "";
      if (field === "mobile") return "Enter a valid 10-digit Indian mobile number, with or without +91.";
      return message ? (typeof field === "string" ? `${field.replaceAll("_", " ")}: ${message}` : message) : "";
    }).filter(Boolean);
    return messages.length ? messages.join(" ") : undefined;
  }
  if (value && typeof value === "object" && "message" in value) {
    return typeof value.message === "string" ? value.message : undefined;
  }
  return undefined;
}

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
      errorDetail = errorMessage(errJson.detail) || errorMessage(errJson.error) || errorDetail;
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
