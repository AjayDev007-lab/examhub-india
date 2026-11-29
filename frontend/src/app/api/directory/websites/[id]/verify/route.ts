import { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return Response.json({ error: "Invalid website id" }, { status: 400 });
  return proxyBackendRequest(request, `/api/directory/websites/${id}/verify`, "admin");
}
