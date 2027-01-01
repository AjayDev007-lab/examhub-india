import { indiaEmployers, scanEmployer } from "./indiaEmployers";
import { zohoReviewLinks } from "./zohoReviewLinks";
import { prioritize, trainReviewModel } from "./guardianLearning";
// ============================================================================
// EXAMHUB INDIA — REAL-TIME DYNAMIC OFFICIAL JOB DISCOVERY & INGESTION ENGINE
// Connects to live official recruitment portals across Central Govt (UPSC, SSC),
// Tamil Nadu (TNPSC), Chennai (GCC), and Corporate IT Portals (Zoho, Infosys).
// Dynamically fetches, parses official tables/notices, runs 5-Pillar Verification,
// preserves audit history, and safely manages durable publishing queue.
// ============================================================================

import { dbStore } from "./data";
import {
  verifyJobOpportunity,
  JobLocationCategory,
  recordDiscoveryVerificationLog,
  syncAutoPublishMetricsFromScan
} from "./aiJobVerification";
import { saveJobForReview } from "./jobReview";
import { getFirestoreAdminDb } from "./firebaseAdmin";
import { notifyAdminOfVerifiedJob } from "./jobAdminNotifications";
import { QUARANTINED_OPPORTUNITIES, HISTORICAL_EXPIRED_ARCHIVE } from "./historicalExpiredArchive";

export interface DiscoverySource {
  id: string;
  name: string;
  category: "CENTRAL_GOVT" | "STATE_GOVT" | "IT_CAREERS" | "HEALTHCARE" | "BANKING";
  locationScope: JobLocationCategory;
  officialPortal: string;
  careersPortal: string;
  reviewLinks?: { title: string; url: string }[];
  status: "ACTIVE" | "MONITORING" | "MANUAL_REVIEW" | "MAINTENANCE";
  lastScannedAt?: string;
  lastSuccessfulCheckAt?: string;
  pagesChecked: number;
  jobsDiscovered: number;
  jobsVerified: number;
  jobsRejectedOrExpired: number;
  jobsPublished: number;
  accessError: string | null;
  httpStatus: number;
}

export interface DiscoveredOpportunity {
  id: string;
  sourceId: string;
  title: string;
  organization_name: string;
  sector: string;
  category: string;
  location: string;
  qualification: string;
  experience_required: string;
  salary_range?: string;
  vacancies_count: number | null;
  notification_number?: string;
  application_start_date: string;
  application_end_date: string | null;
  closing_time_ist?: string | null;
  timezone: string;
  official_notification_url: string;
  official_notification_pdf?: string | null;
  official_application_url: string;
  source_website_url: string;
  is_genuine_official: boolean;
  last_checked_at: string;
}

export interface SourceExecutionError {
  sourceId: string;
  sourceName: string;
  error: string;
  httpStatus?: number;
}

export interface DiscoveryRunSummary {
  sourcesChecked: number;
  totalDiscovered: number;
  // Primary Mutually Exclusive Categories:
  expiredCount: number;
  unverifiableCount: number;
  verifiedActiveCount: number;
  // Publishing & Delivery Status:
  publishedCount: number;
  blockedCount: number;
  adminNotificationsSent: number;
  adminNotificationsSkipped: number;
  adminNotificationsFailed: number;
  // Secondary Tracking & Holding Archives:
  duplicateCount: number;
  newNotificationsFound: number;
  existingNotificationsUpdated: number;
  quarantinedCount: number;
  historicalArchiveCount: number;
}

export interface DiscoveryResultItem {
  title: string;
  organization: string;
  locationCategory: JobLocationCategory;
  primaryClassification: "EXPIRED" | "UNVERIFIABLE" | "VERIFIED_ACTIVE";
  status: string;
  published: boolean;
  officialNotificationUrl: string;
  directPdfUrl: string | null;
  closingDeadline: string | null;
  telegramMessageId?: number;
  reasons: string[];
}

export interface DiscoveryRunResult {
  runId: string;
  timestamp: string;
  durationMs: number;
  sourcesChecked: number;
  totalDiscovered: number;
  verifiedCount: number;
  publishedCount: number;
  blockedCount: number;
  expiredCount: number;
  unverifiableCount: number;
  summary: DiscoveryRunSummary;
  sourceErrors: SourceExecutionError[];
  sourceTelemetry: DiscoverySource[];
  results: DiscoveryResultItem[];
}

// ----------------------------------------------------------------------------
// 1. OFFICIAL MONITORED RECRUITMENT PORTALS
// ----------------------------------------------------------------------------
export const REAL_DISCOVERY_FEED: DiscoveredOpportunity[] = [];

export const OFFICIAL_DISCOVERY_SOURCES: DiscoverySource[] = [
  {
    id: "src-upsc",
    name: "Union Public Service Commission (UPSC)",
    category: "CENTRAL_GOVT",
    locationScope: "All India",
    officialPortal: "https://upsc.gov.in/active-examinations/",
    careersPortal: "https://upsconline.nic.in",
    status: "ACTIVE",
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: null,
    httpStatus: 0
  },
  {
    id: "src-ssc",
    name: "Staff Selection Commission (SSC)",
    category: "CENTRAL_GOVT",
    locationScope: "All India",
    officialPortal: "https://ssc.gov.in",
    careersPortal: "https://ssc.gov.in/candidate-portal",
    status: "MANUAL_REVIEW", // Angular Single Page Application requiring manual administrative review
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: "SSC portal uses client-side SPA rendering; notices require manual administrative review",
    httpStatus: 0
  },
  {
    id: "src-tnpsc",
    name: "Tamil Nadu Public Service Commission (TNPSC)",
    category: "STATE_GOVT",
    locationScope: "Tamil Nadu",
    officialPortal: "https://www.tnpsc.gov.in/english/Notification1.aspx",
    careersPortal: "https://apply.tnpscexams.in",
    status: "ACTIVE",
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: null,
    httpStatus: 0
  },
  {
    id: "src-gcc",
    name: "Greater Chennai Corporation (GCC)",
    category: "HEALTHCARE",
    locationScope: "Chennai",
    officialPortal: "https://chennaicorporation.gov.in/gcc/",
    careersPortal: "https://chennaicorporation.gov.in/gcc/",
    status: "ACTIVE",
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: null,
    httpStatus: 0
  },
  {
    id: "src-zoho",
    name: "Zoho Corporation Tech Careers",
    category: "IT_CAREERS",
    locationScope: "Chennai",
    officialPortal: "https://careers.zohocorp.com/jobs/careers",
    careersPortal: "https://careers.zohocorp.com/candidateportal",
    status: "MONITORING",
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: null,
    httpStatus: 0
  },
  {
    id: "src-infosys",
    name: "Infosys Limited Talent Portal",
    category: "IT_CAREERS",
    locationScope: "Remote",
    officialPortal: "https://career.infosys.com/jobs?countrycode=IN",
    careersPortal: "https://career.infosys.com",
    status: "MONITORING",
    pagesChecked: 0,
    jobsDiscovered: 0,
    jobsVerified: 0,
    jobsRejectedOrExpired: 0,
    jobsPublished: 0,
    accessError: null,
    httpStatus: 0
  },
  ...indiaEmployers.map(({id,name,portal}): DiscoverySource => ({
    id, name, officialPortal:portal, careersPortal:portal, category:"IT_CAREERS", locationScope:"All India",
    status:"MONITORING", pagesChecked:0, jobsDiscovered:0, jobsVerified:0, jobsRejectedOrExpired:0,
    jobsPublished:0, accessError:null, httpStatus:0
  }))
];

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9"
};

// ----------------------------------------------------------------------------
// 2. INDIAN TIMEZONE DATE PARSING HELPERS
// ----------------------------------------------------------------------------
export function parseUpscTableDate(str: string | undefined): { iso: string | null; timeIst: string | null } {
  if (!str || str.trim() === "NA" || str.trim() === "—") return { iso: null, timeIst: null };
  const m = str.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})(?:,\s+(\d{1,2}):(\d{2})\s*(AM|PM)?)?/i);
  if (!m) return { iso: null, timeIst: null };
  const day = parseInt(m[1], 10);
  const monthNames: Record<string, number> = {
    jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12
  };
  const month = monthNames[m[2].slice(0, 3).toLowerCase()];
  if (!month) return { iso: null, timeIst: null };
  const year = parseInt(m[3], 10);
  let hour = m[4] ? parseInt(m[4], 10) : 18;
  const min = m[5] ? parseInt(m[5], 10) : 0;
  const ampm = m[6] ? m[6].toUpperCase() : "PM";
  if (ampm === "PM" && hour < 12) hour += 12;
  if (ampm === "AM" && hour === 12) hour = 0;

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  const hh = String(hour).padStart(2, "0");
  const mi = String(min).padStart(2, "0");
  const timeIst = `${hh}:${mi}:00 IST`;
  return { iso: `${year}-${mm}-${dd}T${hh}:${mi}:00+05:30`, timeIst };
}

export function parseTnpscTableDate(str: string | undefined): { iso: string | null; timeIst: string | null } {
  if (!str) return { iso: null, timeIst: null };
  const m = str.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (!m) return { iso: null, timeIst: null };
  const day = String(parseInt(m[1], 10)).padStart(2, "0");
  const month = String(parseInt(m[2], 10)).padStart(2, "0");
  const year = m[3];
  return { iso: `${year}-${month}-${day}T23:59:59+05:30`, timeIst: "23:59:59 IST" };
}

// ----------------------------------------------------------------------------
// 3. LIVE OFFICIAL PORTAL SCRAPERS & FETCHERS
// ----------------------------------------------------------------------------

/**
 * UPSC Live Scraper: Fetches and parses active examinations table from upsc.gov.in
 */
async function fetchUpscLiveNotifications(): Promise<{ jobs: DiscoveredOpportunity[]; error?: string; status: number }> {
  try {
    const res = await fetch("https://upsc.gov.in/active-examinations/", {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) {
      return { jobs: [], error: `UPSC HTTP ${res.status}`, status: res.status };
    }
    const html = await res.text();
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    const jobs: DiscoveredOpportunity[] = [];

    for (let i = 1; i < rows.length; i++) {
      const cols = [...rows[i][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m =>
        m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      );
      if (cols.length >= 4) {
        const title = cols[0];
        const noticeNo = cols[1] === "—" ? undefined : cols[1];
        const examDate = cols[2];
        const lastDateRaw = cols[3];
        const linkMatch = rows[i][1].match(/href="([^"]+)"/i);
        const detailUrl = linkMatch
          ? (linkMatch[1].startsWith("http") ? linkMatch[1] : `https://upsc.gov.in${linkMatch[1]}`)
          : "https://upsc.gov.in/active-examinations/";

        const parsedDate = parseUpscTableDate(lastDateRaw);
        const slug = `upsc-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

        jobs.push({
          id: slug,
          sourceId: "src-upsc",
          title: `UPSC ${title}`,
          organization_name: "Union Public Service Commission",
          sector: "CENTRAL_GOVT",
          category: "GOVERNMENT",
          location: "All India",
          qualification: "Degree of a recognized University or equivalent eligibility as notified",
          experience_required: "Fresher / As per official notification",
          vacancies_count: null, // UPSC vacancies notified in detailed Gazette
          notification_number: noticeNo,
          application_start_date: new Date().toISOString(),
          application_end_date: parsedDate.iso,
          closing_time_ist: parsedDate.timeIst,
          timezone: "Asia/Kolkata",
          official_notification_url: detailUrl,
          official_notification_pdf: null,
          official_application_url: "https://upsconline.nic.in",
          source_website_url: "https://upsc.gov.in/active-examinations/",
          is_genuine_official: true,
          last_checked_at: new Date().toISOString()
        });
      }
    }
    return { jobs, status: 200 };
  } catch (err: any) {
    return { jobs: [], error: err.message || "Failed to fetch UPSC portal", status: 0 };
  }
}

/**
 * TNPSC Live Scraper: Fetches and parses English notifications table from tnpsc.gov.in
 * Extracts direct PDF links and exact gazette numbers
 */
async function fetchTnpscLiveNotifications(): Promise<{ jobs: DiscoveredOpportunity[]; error?: string; status: number }> {
  try {
    const res = await fetch("https://www.tnpsc.gov.in/english/Notification1.aspx", {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(25000),
      cache: "no-store"
    });
    if (!res.ok) {
      return { jobs: [], error: `TNPSC HTTP ${res.status}`, status: res.status };
    }
    const html = await res.text();
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    const jobs: DiscoveredOpportunity[] = [];

    // Parse top 14 most recent notifications
    const limit = Math.min(rows.length, 16);
    for (let i = 1; i < limit; i++) {
      const cols = [...rows[i][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m =>
        m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      );
      if (cols.length >= 5) {
        const notifNo = cols[1];
        const rawTitle = cols[2];
        const regStart = cols[3];
        const regEnd = cols[4];

        // Clean title
        const cleanTitle = rawTitle.replace(/\b(APPLY ONLINE|ADDENDUM|Download Hall Ticket)\b.*/i, "").trim();
        if (cleanTitle.length > 5) {
          const startDateObj = parseTnpscTableDate(regStart);
          const endDateObj = parseTnpscTableDate(regEnd);

          // Extract direct PDF link from row
          const pdfMatch = rows[i][1].match(/href="(\.\.\/Document\/[^"]+\.pdf)"/i) || rows[i][1].match(/href="([^"]+\.pdf)"/i);
          const directPdfUrl = pdfMatch
            ? (pdfMatch[1].startsWith("http") ? pdfMatch[1] : `https://www.tnpsc.gov.in/${pdfMatch[1].replace(/^\.\.\//, "")}`)
            : null;

          const slug = `tnpsc-${notifNo.replace(/[^a-z0-9]+/gi, "-")}-${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}`;

          jobs.push({
            id: slug,
            sourceId: "src-tnpsc",
            title: `TNPSC ${cleanTitle}`,
            organization_name: "Tamil Nadu Public Service Commission",
            sector: "STATE_GOVT",
            category: "GOVERNMENT",
            location: "Tamil Nadu",
            qualification: "As specified in official TNPSC Gazette notification",
            experience_required: "Fresher / As per norms",
            vacancies_count: null,
            notification_number: notifNo,
            application_start_date: startDateObj.iso || new Date().toISOString(),
            application_end_date: endDateObj.iso,
            closing_time_ist: endDateObj.timeIst,
            timezone: "Asia/Kolkata",
            official_notification_url: directPdfUrl || "https://www.tnpsc.gov.in/english/Notification1.aspx",
            official_notification_pdf: directPdfUrl,
            official_application_url: "https://apply.tnpscexams.in",
            source_website_url: "https://www.tnpsc.gov.in/english/Notification1.aspx",
            is_genuine_official: true,
            last_checked_at: new Date().toISOString()
          });
        }
      }
    }
    return { jobs, status: 200 };
  } catch (err: any) {
    return { jobs: [], error: err.message || "Failed to fetch TNPSC portal", status: 0 };
  }
}

/**
 * Greater Chennai Corporation Live Scraper: Fetches recruitment PDF links from chennaicorporation.gov.in
 */
async function fetchGccLiveNotifications(): Promise<{ jobs: DiscoveredOpportunity[]; error?: string; status: number }> {
  try {
    const res = await fetch("https://chennaicorporation.gov.in/gcc/", {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) {
      return { jobs: [], error: `GCC HTTP ${res.status}`, status: res.status };
    }
    const html = await res.text();
    const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
      .map(m => ({ href: m[1], text: m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() }))
      .filter(x => x.text.toLowerCase().includes("recruit") || x.href.toLowerCase().includes("recruit") || x.href.toLowerCase().includes("nuhm"));

    const jobs: DiscoveredOpportunity[] = [];
    const seen = new Set<string>();

    for (const l of links.slice(0, 5)) {
      if (seen.has(l.text)) continue;
      seen.add(l.text);

      const pdfUrl = l.href.startsWith("http")
        ? l.href
        : `https://chennaicorporation.gov.in${l.href.startsWith("/") ? "" : "/"}${l.href}`;

      const slug = `gcc-${l.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`;

      jobs.push({
        id: slug,
        sourceId: "src-gcc",
        title: `GCC ${l.text}`,
        organization_name: "Greater Chennai Corporation",
        sector: "HEALTHCARE",
        category: "GOVERNMENT",
        location: "Chennai, Tamil Nadu",
        qualification: "As specified in official Corporation notification PDF",
        experience_required: "As per official notification",
        vacancies_count: null,
        application_start_date: new Date().toISOString(),
        application_end_date: null, // GCC contractual notices have dates embedded in CID-encoded PDF; missing machine dates held back
        closing_time_ist: null,
        timezone: "Asia/Kolkata",
        official_notification_url: pdfUrl,
        official_notification_pdf: pdfUrl,
        official_application_url: "https://chennaicorporation.gov.in/gcc/",
        source_website_url: "https://chennaicorporation.gov.in",
        is_genuine_official: true,
        last_checked_at: new Date().toISOString()
      });
    }
    return { jobs, status: 200 };
  } catch (err: any) {
    return { jobs: [], error: err.message || "Failed to fetch GCC portal", status: 0 };
  }
}

// Only accept dated JobPosting records from the employer's own site.
async function employerJobs(sourceId: string, domain: string) {
  const src = OFFICIAL_DISCOVERY_SOURCES.find(s => s.id === sourceId)!;
  const response = await fetch(src.officialPortal, { headers: BROWSER_HEADERS, cache: "no-store", signal: AbortSignal.timeout(10000) });
  const jobs: DiscoveredOpportunity[] = [];
  const trusted = (url: URL) => url.protocol === "https:" && !url.username && !url.password &&
    (url.hostname === domain || url.hostname.endsWith("." + domain));
  if (!response.ok || !trusted(new URL(response.url))) return {
    jobs, status: response.status, error: response.status === 403
      ? "Employer denied automated access (HTTP 403). Review the official listing directly."
      : "Employer feed unavailable or redirected outside its domain"
  };
  const html = await response.text();
  for (const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const root = JSON.parse(match[1]);
      for (const row of [root].flat().flatMap(node => node?.["@graph"] || node?.itemListElement || node)) {
        const post = row?.item || row;
        if (post?.["@type"] !== "JobPosting" || !post.title || !post.url || !post.hiringOrganization?.name) continue;
        const link = new URL(post.url, response.url);
        const address = [post.jobLocation].flat().find(loc => /^(IN|India)$/i.test(loc?.address?.addressCountry?.name || loc?.address?.addressCountry))?.address;
        if (!address || !trusted(link) || !Number.isFinite(Date.parse(post.datePosted)) || !Number.isFinite(Date.parse(post.validThrough))) continue;
        if (Date.parse(post.datePosted) > Date.now() || Date.parse(post.validThrough) <= Date.now()) continue;
        jobs.push({
          id: link.href, sourceId, title: String(post.title), organization_name: String(post.hiringOrganization.name),
          sector: "IT_CAREERS", category: "IT_PRIVATE", location: address.addressLocality || "India",
          qualification: "See employer notice", experience_required: "See employer notice", vacancies_count: null,
          application_start_date: post.datePosted, application_end_date: post.validThrough, timezone: "Asia/Kolkata",
          official_notification_url: link.href, official_application_url: link.href, source_website_url: response.url,
          is_genuine_official: true, last_checked_at: new Date().toISOString()
        });
        if (jobs.length >= 5) return { jobs, status: response.status };
      }
    } catch { continue; }
  }
  // Undated openings are evidence for the admin only. Never synthesize dates.
  const reviewLinks = sourceId === "src-zoho" ? zohoReviewLinks(html).filter(link =>
    !jobs.some(job => new URL(job.official_application_url).pathname === new URL(link.url).pathname)) : [];
  return { jobs, status: response.status, reviewLinks,
    error: jobs.length || reviewLinks.length ? undefined : "No dated India vacancies parsed. Review the employer portal." };

}

/**
 * Staff Selection Commission Status Checker:
 * Notes Angular client architecture and flags for manual administrative review.
 */
async function checkSscLiveStatus(): Promise<{ jobs: DiscoveredOpportunity[]; error?: string; status: number }> {
  try {
    const res = await fetch("https://ssc.gov.in", {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(8000)
    });
    return {
      jobs: [],
      error: "SSC portal uses client-side SPA rendering; notices require manual administrative review",
      status: res.status
    };
  } catch (err: any) {
    return {
      jobs: [],
      error: err.message || "Failed to reach SSC portal",
      status: 0
    };
  }
}

// Serverless instances do not share memory. Read the durable run history instead.
export async function getDiscoveryHistory(limit: number = 20): Promise<DiscoveryRunResult[]> {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Discovery storage unavailable");
  const snapshot = await db.collection("job_discovery_runs")
    .orderBy("timestamp", "desc").limit(Math.min(Math.max(limit, 1), 50)).get();
  return snapshot.docs.map(doc => doc.data() as DiscoveryRunResult);
}

// ----------------------------------------------------------------------------
// 4. MAIN DYNAMIC JOB DISCOVERY SWEEP & RECONCILIATION ENGINE
// ----------------------------------------------------------------------------
export async function runAutomatedJobDiscovery(options?: {
  forcePublish?: boolean;
  sourceFilter?: string;
  maxJobsToPublish?: number;
}): Promise<DiscoveryRunResult> {
  const startTime = Date.now();
  const runId = `DISC-${Date.now()}`;


  let activeSources = OFFICIAL_DISCOVERY_SOURCES.map(s => ({ ...s }));
  if (options?.sourceFilter && options.sourceFilter !== "ALL") {
    activeSources = activeSources.filter(s => s.category === options.sourceFilter);
  }

  const sourceErrors: SourceExecutionError[] = [];

  // 1. Fetch live notifications from all official sources in parallel
  const training = trainReviewModel();
  type SourceResult = { reviewLinks?: DiscoverySource["reviewLinks"]; pagesChecked?: number;
    jobs: DiscoveredOpportunity[]; error?: string; status: number };
  const collectors: Record<string, () => Promise<SourceResult>> = {
    "src-upsc": fetchUpscLiveNotifications,
    "src-tnpsc": fetchTnpscLiveNotifications,
    "src-gcc": fetchGccLiveNotifications,
    "src-zoho": () => employerJobs("src-zoho", "careers.zohocorp.com"),
    "src-infosys": () => employerJobs("src-infosys", "infosys.com"),
    "src-ssc": checkSscLiveStatus,
  };
  for (const employer of indiaEmployers) collectors[employer.id] = () => scanEmployer(employer);
  const fetched = await Promise.allSettled(activeSources.map(async source => collectors[source.id]()));

  const allDiscoveredJobs: DiscoveredOpportunity[] = [];

  function processSourceResult(
    sourceId: string,
    result: PromiseSettledResult<SourceResult>
  ) {
    const src = activeSources.find(s => s.id === sourceId);
    if (!src) return;

    src.lastScannedAt = new Date().toISOString();

    if (result.status === "fulfilled") {
      const data = result.value;
      src.httpStatus = data.status;
      src.pagesChecked = data.pagesChecked ?? 1;
      if (data.reviewLinks?.length) src.reviewLinks = data.reviewLinks;
      if (data.status === 200) {
        src.lastSuccessfulCheckAt = new Date().toISOString();
      }
      if (data.error) {
        src.status = "MAINTENANCE";
        src.accessError = data.error;
        if (sourceId === "src-ssc" && data.status === 200) {
          src.status = "MANUAL_REVIEW";
        } else {
          sourceErrors.push({ sourceId, sourceName: src.name, error: data.error, httpStatus: data.status });
        }
      } else if (data.reviewLinks?.length) {
        src.status = "MANUAL_REVIEW";
        src.accessError = "These openings lack verified dates. Excluded from publishing.";
      } else {
        src.accessError = null;
        src.status = "ACTIVE";
      }
      src.jobsDiscovered += data.jobs.length;
      allDiscoveredJobs.push(...data.jobs);
    } else {
      src.status = "MAINTENANCE";
      src.accessError = result.reason?.message || "Source network request failed";
      sourceErrors.push({
        sourceId,
        sourceName: src.name,
        error: src.accessError || "Request failed"
      });
    }
  }

  fetched.forEach((result,index) => processSourceResult(activeSources[index].id,result));

  prioritize(allDiscoveredJobs, await training, job => job);
  let totalDiscovered = allDiscoveredJobs.length;
  let newNotificationsFound = 0;
  let existingNotificationsUpdated = 0;
  let expiredCount = 0;
  let unverifiableCount = 0;
  let rejectedCount = 0;
  let suspiciousCount = 0;
  let verifiedActiveCount = 0;
  let adminNotificationsSent = 0;
  let adminNotificationsSkipped = 0;
  let adminNotificationsFailed = 0;
  let duplicateCount = 0;
  let publishedCount = 0;

  const results: DiscoveryResultItem[] = [];
  const existingJobs = (dbStore as any).jobs || [];
  const seenSlugsInBatch = new Set<string>();

  for (const item of allDiscoveredJobs) {
    const src = activeSources.find(s => s.id === item.sourceId);

    const slug = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const newJob: any = {
      id: existingJobs.length > 0 ? Math.max(...existingJobs.map((j: any) => j.id)) + 1 : 1,
      title: item.title,
      sourceId: item.sourceId,
      slug,
      organization_name: item.organization_name,
      sector: item.sector,
      category: item.category,
      job_description: `Official recruitment opportunity published by ${item.organization_name}. Verified against official portal.`,
      vacancies_count: item.vacancies_count,
      total_vacancies: item.vacancies_count,
      qualification: item.qualification,
      experience_required: item.experience_required,
      salary_range: item.salary_range || null,
      location: item.location,
      work_mode: item.location.toLowerCase().includes("remote") ? "REMOTE" : "ON_SITE",
      application_start_date: item.application_start_date,
      application_end_date: item.application_end_date,
      official_notification_url: item.official_notification_url,
      official_notification_pdf: item.official_notification_pdf || null,
      official_application_url: item.official_application_url,
      source_website_url: item.source_website_url,
      status: "PENDING_APPROVAL",
      view_count: 0,
      apply_clicks_count: 0,
      published_at: null,
      created_at: new Date().toISOString()
    };

    // Check tracking status
    const existingIndex = existingJobs.findIndex(
      (j: any) => j.title.toLowerCase() === newJob.title.toLowerCase()
    );
    if (existingIndex >= 0) {
      existingNotificationsUpdated++;
    } else {
      newNotificationsFound++;
    }

    // Check duplicate within batch
    const listingKey = JSON.stringify([item.organization_name, slug, item.official_notification_url, item.application_end_date]);
    if (seenSlugsInBatch.has(listingKey)) {
      duplicateCount++;
      continue;
    } else {
      seenSlugsInBatch.add(listingKey);
    }

    // 2. Run 5-Pillar AI Verification
    const verification = await verifyJobOpportunity(newJob);

    // Reconciled Primary Classification Assignment:
    let primaryClassification: "EXPIRED" | "UNVERIFIABLE" | "VERIFIED_ACTIVE";

    if (verification.status === "EXPIRED") {
      primaryClassification = "EXPIRED";
      expiredCount++;
      newJob.status = "EXPIRED";
      newJob.is_expired = true;
      newJob.application_action_disabled = true;
      if (src) src.jobsRejectedOrExpired++;

      if (existingIndex < 0) {
        existingJobs.unshift(newJob);
      }

      recordDiscoveryVerificationLog({
        jobId: newJob.id,
        title: newJob.title,
        organization: newJob.organization_name,
        sourceUrl: item.official_notification_url,
        applyUrl: item.official_application_url,
        locationCategory: verification.evidence.locationCategory,
        status: "EXPIRED",
        score: verification.score,
        reasons: verification.reasons,
        evidence: verification.evidence,
        publishedToTelegram: false
      });

      results.push({
        title: newJob.title,
        organization: newJob.organization_name,
        locationCategory: verification.evidence.locationCategory,
        primaryClassification: "EXPIRED",
        status: "EXPIRED",
        published: false,
        officialNotificationUrl: item.official_notification_url,
        directPdfUrl: item.official_notification_pdf || null,
        closingDeadline: item.application_end_date,
        reasons: verification.reasons
      });
    } else if (verification.status === "UNVERIFIABLE" || verification.status === "REJECTED" || verification.status === "SUSPICIOUS" || verification.status === "DUPLICATE") {
      primaryClassification = "UNVERIFIABLE";
      if (verification.status === "DUPLICATE") duplicateCount++;
      else if (verification.status === "REJECTED") rejectedCount++;
      else if (verification.status === "SUSPICIOUS") suspiciousCount++;
      else unverifiableCount++;
      if (src) src.jobsRejectedOrExpired++;

      if (existingIndex < 0) {
        existingJobs.unshift(newJob);
      }

      recordDiscoveryVerificationLog({
        jobId: newJob.id,
        title: newJob.title,
        organization: newJob.organization_name,
        sourceUrl: item.official_notification_url,
        applyUrl: item.official_application_url,
        locationCategory: verification.evidence.locationCategory,
        status: verification.status,
        score: verification.score,
        reasons: verification.reasons,
        evidence: verification.evidence,
        publishedToTelegram: false
      });

      results.push({
        title: newJob.title,
        organization: newJob.organization_name,
        locationCategory: verification.evidence.locationCategory,
        primaryClassification: "UNVERIFIABLE",
        status: verification.status,
        published: false,
        officialNotificationUrl: item.official_notification_url,
        directPdfUrl: item.official_notification_pdf || null,
        closingDeadline: item.application_end_date,
        reasons: verification.reasons
      });
    } else {
      // Status is VERIFIED
      primaryClassification = "VERIFIED_ACTIVE";
      verifiedActiveCount++;
      if (src) src.jobsVerified++;

      if (existingIndex < 0) {
        existingJobs.unshift(newJob);
      }

      // Discovery creates review proposals only. Channel delivery requires an explicit admin action.
      const saved = verification.status === "VERIFIED" && item.is_genuine_official
        ? await saveJobForReview(newJob) : false;
      let notificationOutcome: "SENT" | "SKIPPED" | "FAILED" = "SKIPPED";
      if (saved && adminNotificationsSent < 5) {
        notificationOutcome = await notifyAdminOfVerifiedJob(item, saved);
        if (notificationOutcome === "SENT") adminNotificationsSent++;
        else if (notificationOutcome === "FAILED") adminNotificationsFailed++;
        else adminNotificationsSkipped++;
      } else {
        adminNotificationsSkipped++;
      }

      const approvalReason = saved
        ? `Verified and saved for admin approval (Telegram admin alert: ${notificationOutcome}).`
        : "Verified, but could not persist review proposal (check Firestore Admin credentials).";

      recordDiscoveryVerificationLog({
        jobId: newJob.id,
        title: newJob.title,
        organization: newJob.organization_name,
        sourceUrl: item.official_notification_url,
        applyUrl: item.official_application_url,
        locationCategory: verification.evidence.locationCategory,
        status: "VERIFIED",
        score: verification.score,
        reasons: [approvalReason, ...verification.reasons],
        evidence: verification.evidence,
        publishedToTelegram: false
      });

      results.push({
        title: newJob.title,
        organization: newJob.organization_name,
        locationCategory: verification.evidence.locationCategory,
        primaryClassification: "VERIFIED_ACTIVE",
        status: saved ? "PENDING_APPROVAL" : "REVIEW_NOT_SAVED",
        published: false,
        officialNotificationUrl: item.official_notification_url,
        directPdfUrl: item.official_notification_pdf || null,
        closingDeadline: item.application_end_date,
        reasons: [approvalReason],
      });
    }
  }

  // Exact Blocked Count: Only jobs blocked by verification (expired, unverifiable, rejected, suspicious, or duplicate)
  const blockedCount = expiredCount + unverifiableCount + rejectedCount + suspiciousCount;
  const durationMs = Date.now() - startTime;

  // Keep Cockpit dashboard counters strictly synchronized with actual scan results
  syncAutoPublishMetricsFromScan({
    discovered: totalDiscovered,
    verified: verifiedActiveCount,
    published: publishedCount,
    rejected: rejectedCount,
    expired: expiredCount,
    suspicious: suspiciousCount,
    unverifiable: unverifiableCount,
    duplicates: duplicateCount
  });

  const summary: DiscoveryRunSummary = {
    sourcesChecked: activeSources.length,
    totalDiscovered,
    expiredCount,
    unverifiableCount,
    verifiedActiveCount,
    publishedCount,
    blockedCount,
    adminNotificationsSent,
    adminNotificationsSkipped,
    adminNotificationsFailed,
    duplicateCount,
    newNotificationsFound,
    existingNotificationsUpdated,
    quarantinedCount: QUARANTINED_OPPORTUNITIES.length,
    historicalArchiveCount: HISTORICAL_EXPIRED_ARCHIVE.length
  };

  const runRecord: DiscoveryRunResult = {
    runId,
    timestamp: new Date().toISOString(),
    durationMs,
    sourcesChecked: activeSources.length,
    totalDiscovered,
    verifiedCount: verifiedActiveCount,
    publishedCount,
    blockedCount,
    expiredCount,
    unverifiableCount,
    summary,
    sourceErrors,
    sourceTelemetry: activeSources,
    results
  };

  const discoveryDb = getFirestoreAdminDb();
  if (!discoveryDb) throw new Error("Discovery storage unavailable; run could not be recorded");
  await discoveryDb.collection("job_discovery_runs").doc(runId).set(
    JSON.parse(JSON.stringify(runRecord))
  );

  if (dbStore.auditLogs) {
    dbStore.auditLogs.unshift({
      id: Date.now(),
      action: "DYNAMIC_JOB_DISCOVERY_CYCLE_COMPLETED",
      target: "DISCOVERY_ENGINE",
      performed_by: "REALTIME_OFFICIAL_SCRAPER",
      risk: "LOW",
      status: "SUCCESS",
      timestamp: new Date().toISOString(),
      details: `Live checked ${activeSources.length} sources, discovered ${totalDiscovered} notifications (Expired: ${expiredCount}, Unverifiable: ${unverifiableCount}, Verified Active: ${verifiedActiveCount}, Published: ${publishedCount}).`
    });
  }

  return runRecord;
}
