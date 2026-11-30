import { NextRequest, NextResponse } from "next/server";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return proxyApplicationRequest(request, params);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return proxyApplicationRequest(request, params);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return proxyApplicationRequest(request, params);
}

async function proxyApplicationRequest(request: NextRequest, params: Promise<{ id: string }>) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ detail: "Invalid application ID." }, { status: 400 });
  const prefix = session.role === "admin" ? "/api/admin/student-applications" : "/api/student/applications";
  return proxyBackendRequest(request, `${prefix}/${id}`, session.role);
}
