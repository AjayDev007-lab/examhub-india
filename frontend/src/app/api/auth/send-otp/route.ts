import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: Request) {
  if (!BACKEND_URL) {
    return NextResponse.json({ detail: "OTP delivery is not configured." }, { status: 503 });
  }
  try {
    const body = await request.json();
    const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json({ detail: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }

    const upstream = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, purpose: "LOGIN" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "OTP delivery service is unavailable." }, { status: 503 });
  }
}
