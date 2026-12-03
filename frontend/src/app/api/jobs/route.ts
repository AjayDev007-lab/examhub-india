import { NextRequest, NextResponse } from "next/server";
import { proxyBackendRequest } from "@/lib/backendProxy";
import { listVerifiedJobs } from "@/lib/verifiedJobFeed";

const BACKEND_URL = process.env.BACKEND_URL;

export async function GET(request: NextRequest) {
  const durableJobs = await listVerifiedJobs().catch(() => null);
  if (durableJobs !== null) {
    const params = request.nextUrl.searchParams;
    const bySlug = new Map<string, Record<string, any>>();
    if (BACKEND_URL) {
      try {
        const backendResponse = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/api/jobs?limit=100`, {
          cache: "no-store",
          signal: AbortSignal.timeout(2000)
        });
        if (backendResponse.ok) {
          const backendData = await backendResponse.json().catch(() => ({}));
          for (const job of backendData.jobs || []) {
            const key = String(job.slug || job.id || "");
            if (key) bySlug.set(key, job);
          }
        }
      } catch {
        // Firestore is the durable feed; the SQL API is only an optional source
        // for existing manually published listings.
      }
    }
    for (const job of durableJobs) bySlug.set(String(job.slug), job);
    const search = params.get("search")?.toLowerCase().trim();
    const category = params.get("category")?.toUpperCase();
    const sector = params.get("sector")?.toUpperCase();
    const qualification = params.get("qualification")?.toLowerCase();
    const experience = params.get("experience")?.toUpperCase();
    const location = params.get("location")?.toLowerCase();
    const workMode = params.get("work_mode")?.toUpperCase();
    const sortBy = params.get("sort_by") || "latest";
    const limit = Math.min(Math.max(Number(params.get("limit") || 50), 1), 100);
    const offset = Math.max(Number(params.get("offset") || 0), 0);
    const now = Date.now();
    const closingDays = params.get("closing_soon_days") || (params.get("closing_soon") === "true" ? "3" : null);
    const rows = [...bySlug.values()].filter((job) => {
      if (job.status !== "PUBLISHED") return false;
      if (job.application_end_date && new Date(job.application_end_date).getTime() < now) return false;
      if (search && ![job.title, job.organization_name, job.qualification, job.required_skills].some((value) => String(value || "").toLowerCase().includes(search))) return false;
      if (category && category !== "ALL" && String(job.category || "").toUpperCase() !== category) return false;
      if (sector && sector !== "ALL" && String(job.sector || "").toUpperCase() !== sector) return false;
      if (qualification && qualification !== "all" && !String(job.qualification || "").toLowerCase().includes(qualification)) return false;
      if (location && location !== "all" && !String(job.location || "").toLowerCase().includes(location)) return false;
      if (experience && experience !== "ALL" && String(job.experience_required || "").toUpperCase() !== experience) return false;
      if (workMode && workMode !== "ALL" && String(job.work_mode || "").toUpperCase() !== workMode) return false;
      if (params.get("is_featured") === "true" && !job.is_featured) return false;
      if (closingDays) {
        const deadline = job.application_end_date ? new Date(job.application_end_date).getTime() : NaN;
        if (!Number.isFinite(deadline) || deadline > now + Number(closingDays) * 86400000) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "deadline") return new Date(a.application_end_date || "9999-12-31").getTime() - new Date(b.application_end_date || "9999-12-31").getTime();
      if (sortBy === "popular") return Number(b.view_count || 0) - Number(a.view_count || 0);
      if (sortBy === "vacancies") return Number(b.vacancies_count || 0) - Number(a.vacancies_count || 0);
      return new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime();
    });
    return NextResponse.json({ jobs: rows.slice(offset, offset + limit), total: rows.length, limit, offset });
  }
  if (!BACKEND_URL) {
    return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  }
  try {
    const params = new URLSearchParams(request.nextUrl.searchParams);
    const closingSoon = params.get("closing_soon");
    if (closingSoon) {
      params.delete("closing_soon");
      params.set("closing_soon_days", closingSoon === "true" ? "3" : closingSoon);
    }
    const query = params.toString();
    const suffix = query ? `?${query}` : "";
    const upstream = await fetch(`${BACKEND_URL}/api/jobs${suffix}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ detail: "Job information is temporarily unavailable" }, { status: 503 });
  }
}

export function POST(request: NextRequest) {
  return proxyBackendRequest(request, "/api/jobs", "admin");
}
