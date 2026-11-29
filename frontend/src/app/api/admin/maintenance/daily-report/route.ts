import { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export function GET(request: NextRequest) {
  return proxyBackendRequest(request, "/api/admin/maintenance/daily-report", "admin");
}
