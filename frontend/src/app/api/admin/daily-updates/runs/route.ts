import { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export function POST(request: NextRequest) {
  return proxyBackendRequest(request, "/api/admin/daily-updates/runs", "admin");
}
