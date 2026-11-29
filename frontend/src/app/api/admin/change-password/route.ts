import { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";

export function PUT(request: NextRequest) {
  return proxyBackendRequest(request, "/api/admin/change-password", "admin");
}
