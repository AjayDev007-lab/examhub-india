import { NextResponse } from "next/server";

type AgentResult = { ok: boolean; status: number; data?: unknown; error?: string };

function getAgentConfig(): { baseUrl: string; apiKey: string } | null {
  const rawUrl = process.env.WEBSITE_AGENT_URL?.trim();
  const apiKey = process.env.WEBSITE_AGENT_API_KEY?.trim();
  if (!rawUrl || !apiKey) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && process.env.NODE_ENV === "production") return null;
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") return null;
    return { baseUrl: url.toString().replace(/\/+$/, ""), apiKey };
  } catch {
    return null;
  }
}

export async function callWebsiteAgent(path: string, init: RequestInit = {}): Promise<AgentResult> {
  const config = getAgentConfig();
  if (!config) return { ok: false, status: 503, error: "Website agent URL or server key is missing or invalid." };
  try {
    const headers = new Headers(init.headers);
    headers.set("X-Agent-API-Key", config.apiKey);
    if (init.body) headers.set("Content-Type", "application/json");
    const response = await fetch(`${config.baseUrl}/api/v1${path}`, {
      ...init,
      headers,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (response.status >= 300 && response.status < 400) {
      return {
        ok: false,
        status: 502,
        error: "Website agent redirected the request (likely Vercel Deployment Protection). Disable SSO protection on the agent project or configure a bypass secret.",
      };
    }
    const data = await response.json().catch(() => null);
    return response.ok
      ? { ok: true, status: response.status, data }
      : { ok: false, status: response.status, error: typeof data?.detail === "string" ? data.detail : "Website agent returned an error." };
  } catch {
    return { ok: false, status: 503, error: "Website agent is unreachable. Check its public URL and service status." };
  }
}

export function agentErrorResponse(result: AgentResult): NextResponse {
  return NextResponse.json({ success: false, error: result.error || "Website agent request failed." }, { status: result.status || 502 });
}
