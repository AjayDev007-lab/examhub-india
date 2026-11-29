import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/data";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const password_confirm = body.password_confirm ?? body.confirm_password;
    if (!full_name) return NextResponse.json({ detail: "Please enter your full name." }, { status: 400 });
    if (!email || !email.includes("@")) return NextResponse.json({ detail: "Please enter a valid email address." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ detail: "Password must be at least 8 characters long." }, { status: 400 });
    if (password !== password_confirm) return NextResponse.json({ detail: "Passwords do not match." }, { status: 400 });

    if (BACKEND_URL) {
      try {
        const upstream = await fetch(`${BACKEND_URL}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ full_name, email, mobile: body.mobile, password, password_confirm }),
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        });
        const data = await upstream.json().catch(() => ({}));
        if (upstream.ok && typeof data.access_token === "string") {
          const { access_token: _accessToken, ...publicSession } = data;
          const response = NextResponse.json(publicSession, { status: 201 });
          response.cookies.set("examhub_token", data.access_token, {
            httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
          });
          response.cookies.set("examhub_user_type", "student", {
            httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
          });
          return response;
        } else if (upstream.status === 409 || upstream.status === 400) {
          return NextResponse.json(data, { status: upstream.status });
        }
      } catch (_) {
        // Fallback to standalone register
      }
    }

    // Standalone registration
    const existing = (dbStore.students || []).find((s: any) => s.email?.toLowerCase() === email);
    if (existing) {
      return NextResponse.json({ detail: "An account with this email already exists." }, { status: 409 });
    }

    const newStudent = {
      id: Date.now(),
      full_name,
      email,
      mobile: body.mobile || "",
      password,
      is_active: true,
      is_verified: true,
      mobile_verified: false,
      created_at: new Date().toISOString(),
    };
    dbStore.students.push(newStudent);

    const token = `examhub_student_${Date.now()}`;
    const response = NextResponse.json({
      user_type: "student",
      user: {
        id: newStudent.id,
        full_name: newStudent.full_name,
        email: newStudent.email,
        mobile: newStudent.mobile,
        is_verified: true,
      },
    }, { status: 201 });

    response.cookies.set("examhub_token", token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    response.cookies.set("examhub_user_type", "student", {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
    return response;
  } catch (err: any) {
    return NextResponse.json({ detail: err.message || "Registration service is unavailable" }, { status: 503 });
  }
}
