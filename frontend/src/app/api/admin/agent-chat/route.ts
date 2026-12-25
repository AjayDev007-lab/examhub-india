import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { agentErrorResponse, callWebsiteAgent } from "@/lib/websiteAgent";

export async function POST(request: NextRequest) {
  const denied = await requireAdminSession(request);
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  if (typeof body?.message !== "string" || !body.message.trim() || body.message.length > 3000)
    return NextResponse.json({ error: "Enter a message of up to 3000 characters." }, { status: 400 });
  const result = await callWebsiteAgent("/chat", { method: "POST", body: JSON.stringify({ message: body.message.trim() }) });
  if (!result.ok) return agentErrorResponse(result);
  const data = result.data as { reply?: unknown } | null;
  if (typeof data?.reply !== "string" || !data.reply.trim())
    return NextResponse.json({ error: "Agent returned no reply." }, { status: 502 });
  return NextResponse.json({ reply: data.reply.slice(0, 10000) });
}