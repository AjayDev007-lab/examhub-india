import { NextResponse, NextRequest } from "next/server";
import { proxyPublicBackendRequest } from "@/lib/backendProxy";

export async function GET(req: NextRequest) {
  return proxyPublicBackendRequest(req, "/api/updates");
}
