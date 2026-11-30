import { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

type Context = { params: Promise<{ id: string }> };
async function forward(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return proxyBackendRequest(request, `/api/admin/institutions/${encodeURIComponent(id)}`, "admin");
}

export const GET = forward;
export const PUT = forward;
export const DELETE = forward;
