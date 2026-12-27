import { NextRequest } from "next/server";
import { proxyAuth } from "@/lib/authProxy";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return proxyAuth(request, "login", true);
}
