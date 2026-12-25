import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { agentErrorResponse, callWebsiteAgent } from "@/lib/websiteAgent";

export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const denied = await requireAdminSession(request);
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  if (typeof body?.description !== "string" || !body.description.trim() || body.description.length > 2000) {
    return NextResponse.json({ error: "Describe the page and its usability issues in up to 2000 characters." }, { status: 400 });
  }
  const result = await callWebsiteAgent("/chat", {
    method: "POST",
    body: JSON.stringify({ message: "Suggest practical, accessible website design improvements for this admin-provided description. Explain priorities. Do not claim to have inspected the live page or make changes.\\n" + body.description.trim() }),
  });
  if (!result.ok) return agentErrorResponse(result);
  const data = result.data as { reply?: unknown } | null;
  if (typeof data?.reply !== "string" || !data.reply.trim()) {
    return NextResponse.json({ error: "The agent returned no suggestions." }, { status: 502 });
  }
  return NextResponse.json({ suggestions: data.reply });
}