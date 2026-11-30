import { NextRequest } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const backend = process.env.BACKEND_URL;
  if (!backend) return Response.json({ detail: "Report service is temporarily unavailable." }, { status: 503 });
  const { slug } = await params;
  try {
    const body = await request.arrayBuffer();
    const token = request.cookies.get("examhub_token")?.value;
    const upstream = await fetch(`${backend}/api/jobs/${encodeURIComponent(slug)}/report`, {
      method: "POST",
      headers: { "Content-Type": request.headers.get("content-type") || "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return Response.json(await upstream.json().catch(() => ({})), { status: upstream.status });
  } catch {
    return Response.json({ detail: "Report service is temporarily unavailable." }, { status: 503 });
  }
}
