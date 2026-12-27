import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuthorization, unauthorizedResponse } from "@/lib/adminAuth";
import { getSanitizedTelegramBotToken, setTelegramWebhookUrl } from "@/lib/telegramManager";
import { checkChannelPosting, createChannelChallenge, getChannelLinkedAt, getLinkedChannel, isChannelRole } from "@/lib/telegramChannels";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  try {
    const token = getSanitizedTelegramBotToken();
    const channels = await Promise.all((["results", "privateJobs"] as const).map(async role => {
      const id = await getLinkedChannel(role);
      return { role, configured: Boolean(id), linkedAt: await getChannelLinkedAt(role), ...(id ? await checkChannelPosting(token, id) : { ok: false, title: "", reason: "Not linked" }) };
    }));
    return NextResponse.json({ channels });
  } catch {
    return NextResponse.json({ error: "Channel storage unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  const body = await request.json().catch(() => null);
  if (!isChannelRole(body?.role)) return NextResponse.json({ error: "Invalid channel role" }, { status: 400 });
  try {
    // Keep the existing webhook URL and secret, and include channel posts for pairing.
    const base = new URL(process.env.PUBLIC_BASE_URL || "");
    if (base.protocol !== "https:" || base.hostname !== "examhub-india.vercel.app") throw new Error("Invalid base URL");
    const webhook = await setTelegramWebhookUrl(new URL("/api/telegram/webhook", base).toString());
    if (!webhook.success) return NextResponse.json({ error: "Webhook registration failed" }, { status: 503 });
    const challenge = await createChannelChallenge(body.role);
    return NextResponse.json(challenge);
  } catch {
    return NextResponse.json({ error: "Channel linking is unavailable" }, { status: 503 });
  }
}
