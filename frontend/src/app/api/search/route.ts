import { NextRequest, NextResponse } from "next/server";

type SearchResult = {
  id: string | number;
  title: string;
  subtitle: string;
  category_label: string;
  url: string;
  meta: string;
};

export async function GET(req: NextRequest) {
  const backend = process.env.BACKEND_URL;
  const query = req.nextUrl.searchParams.get("q")?.trim();
  const category = req.nextUrl.searchParams.get("category") || "ALL";
  if (!backend) return NextResponse.json({ error: "Search is temporarily unavailable." }, { status: 503 });
  if (!query) return NextResponse.json({ success: true, query: "", total: 0, results: [] });

  try {
    const requests: Array<Promise<Response>> = [];
    if (category === "ALL" || category === "GOVT_JOB" || category === "IT_JOB") {
      const jobCategory = category === "GOVT_JOB" ? "GOVERNMENT" : category === "IT_JOB" ? "IT" : "ALL";
      requests.push(fetch(`${backend}/api/jobs?search=${encodeURIComponent(query)}&category=${jobCategory}&limit=10`, { cache: "no-store" }));
    }
    if (category === "ALL" || category === "GOVT_JOB" || category === "EXAM") {
      requests.push(fetch(`${backend}/api/updates?search=${encodeURIComponent(query)}&limit=10`, { cache: "no-store" }));
      requests.push(fetch(`${backend}/api/exams?q=${encodeURIComponent(query)}&limit=10`, { cache: "no-store" }));
    }

    const responses = await Promise.all(requests);
    if (responses.some((response) => !response.ok)) {
      return NextResponse.json({ error: "Search is temporarily unavailable." }, { status: 503 });
    }
    const bodies = await Promise.all(responses.map((response) => response.json()));
    const results: SearchResult[] = [];
    for (const body of bodies) {
      const jobs = Array.isArray(body.jobs) ? body.jobs : [];
      for (const item of jobs) results.push({
        id: `job-${item.id}`,
        title: item.title,
        subtitle: item.organization_name || item.organization || "Job notice",
        category_label: "Job",
        url: `/jobs/${item.slug || item.id}`,
        meta: item.last_date_to_apply ? `Apply by ${String(item.last_date_to_apply).slice(0, 10)}` : "Source notice",
      });
      const updates = Array.isArray(body.updates) ? body.updates : [];
      for (const item of updates) results.push({
        id: `update-${item.id}`,
        title: item.title,
        subtitle: item.organization || "Exam update",
        category_label: "Exam update",
        url: item.official_notification_url || item.source_url || "/updates/exams",
        meta: item.publication_date ? `Published ${String(item.publication_date).slice(0, 10)}` : "Source notice",
      });
      if (Array.isArray(body)) for (const item of body) results.push({
        id: `exam-${item.id}`,
        title: item.name,
        subtitle: item.organization_name || "Examination",
        category_label: "Examination",
        url: "/results",
        meta: item.year ? String(item.year) : "Exam details",
      });
    }
    return NextResponse.json({ success: true, query, total: results.length, results: results.slice(0, 30) });
  } catch {
    return NextResponse.json({ error: "Search is temporarily unavailable." }, { status: 503 });
  }
}
