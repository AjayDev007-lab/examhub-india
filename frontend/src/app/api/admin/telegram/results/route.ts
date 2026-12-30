import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/backendProxy";
import { resultFeed, getResultDeliveryStates } from "@/lib/telegramResultFeed";
import { getLinkedChannel } from "@/lib/telegramChannels";
import { decideResult, resultToken } from "@/lib/resultDecision";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  try {
    const [{updates, unavailable}, channel] = await Promise.all([resultFeed(), getLinkedChannel("results")]);
    const recovery = new Map<number | string, {version:string; reason:string}>();
    const states = await getResultDeliveryStates(updates.map(u => u.id), recovery);
    return NextResponse.json({ unavailable, updates: updates.map(u => ({
      id: u.id, recovery: recovery.get(u.id), token: channel ? resultToken(u,channel) : null, noticeDate: u.noticeDate, title: u.title, organization: u.organization, category: u.category,
      source: u.official_notification_url || u.source_url,
      deliveryStatus: states.get(u.id) || "UNCONFIRMED"
    })) });
  } catch { return NextResponse.json({ error: "Verified updates unavailable" }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;
  // Cookie-authenticated mutations must originate from this site.
  if (request.cookies.get("examhub_token") && request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(body.token)) {
    return NextResponse.json({ error: "Refresh notices and try again." }, { status: 400 });
  }
  const result = await decideResult(body.token, true, body.checkedMissing === true ? body.retryVersion : undefined);
  return NextResponse.json({ ...result, error: result.success ? undefined : result.message }, { status: result.status });
}
