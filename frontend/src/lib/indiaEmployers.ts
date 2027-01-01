import type { DiscoveredOpportunity } from "./jobDiscovery";

export const indiaEmployers = [
  { id: "src-astrazeneca", name: "AstraZeneca", portal: "https://careers.astrazeneca.com/india" },
  { id: "src-unilever", name: "Unilever", portal: "https://careers.unilever.com/en/india" },
  { id: "src-citi", name: "Citi", portal: "https://jobs.citi.com/india" },
];

type Employer = typeof indiaEmployers[number];
const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

function dateOnly(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0,10) === value;
}

function closingDay(post: any, name: string) {
  if (post.validThrough) return String(post.validThrough);
  if (name !== "AstraZeneca" || typeof post.description !== "string") return "";
  const text = post.description.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi," ");
  const match = text.match(/Closing Date\s+(\d\d)-([a-z]{3})-(\d{4})\b/i);
  if (!match) return "";
  const month = months.indexOf(match[2].toLowerCase()) + 1;
  return match[3]+"-"+String(month).padStart(2,"0")+"-"+match[1];
}

export function employerLinks(employer: Employer, html: string) {
  const links = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*\shref=["']([^"']+)["']/gi)) {
    try {
      const url = new URL(match[1],employer.portal);
      if (url.origin !== new URL(employer.portal).origin || url.username || url.password ||
          !/^\/(en\/)?job\/[\w%-]+\/[\w%-]+\/\d+\/\d+\/?$/i.test(url.pathname)) continue;
      links.add(url.origin + url.pathname);
      if (links.size >= 4) break;
    } catch { continue; }
  }
  return [...links];
}

export function parseEmployerNotice(employer: Employer, url: string, html: string, now = Date.now()) {
  if (new URL(url).origin !== new URL(employer.portal).origin) return null;
  for (const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const post = JSON.parse(match[1]);
      if (post?.["@type"] !== "JobPosting" || post.url !== url ||
          post.hiringOrganization?.name?.toLowerCase() !== employer.name.toLowerCase() ||
          typeof post.title !== "string" || !post.title.trim()) continue;
      const location = [post.jobLocation].flat().find(item =>
        /^(India|IN)$/i.test(item?.address?.addressCountry?.name || item?.address?.addressCountry));
      if (!location) continue;
      const close = closingDay(post, employer.name);
      const start = String(post.datePosted || "");
      const title = post.title.trim();
      if (!dateOnly(start) || !dateOnly(close)) return {review:{title,url}};
      const openAt = start + "T00:00:00+05:30";
      const closeAt = close + "T23:59:59+05:30";
      if (Date.parse(openAt) > now || Date.parse(closeAt) <= now) return null;
      const job: DiscoveredOpportunity = {
        id:url, sourceId:employer.id, title, organization_name:employer.name,
        sector:"PRIVATE", category:"PRIVATE_JOB", location:location.address.addressLocality || "India",
        qualification:"See employer notice", experience_required:"See employer notice", vacancies_count:null,
        application_start_date:openAt, application_end_date:closeAt, timezone:"Asia/Kolkata",
        official_notification_url:url, official_application_url:url, source_website_url:employer.portal,
        is_genuine_official:true, last_checked_at:new Date(now).toISOString()
      };
      return {job};
    } catch { continue; }
  }
  return null;
}

async function fetchDetail(employer: Employer, url: string) {
  const response = await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7500)});
  if (!response.ok) throw new Error("Job detail unavailable");
  return parseEmployerNotice(employer,url,await response.text());
}

export async function scanEmployer(employer: Employer) {
  const res = await fetch(employer.portal,{cache:"no-store",signal:AbortSignal.timeout(8500)});
  if (!res.ok || new URL(res.url).origin !== new URL(employer.portal).origin) {
    return {status:res.status,jobs:[],error:"Employer directory unavailable"};
  }
  const links = employerLinks(employer,await res.text());
  const records = await Promise.allSettled(links.map(link => fetchDetail(employer,link)));
  const jobs: DiscoveredOpportunity[] = [];
  const reviewLinks: {title:string;url:string}[] = [];
  let failed = 0;
  for (const record of records) {
    if (record.status === "rejected") failed++;
    else if (record.value?.job) jobs.push(record.value.job);
    else if (record.value?.review) reviewLinks.push(record.value.review);
  }
  return {status:res.status,jobs,reviewLinks,pagesChecked:links.length+1,
    error: !links.length ? "No employer detail links found" : failed ? failed+" employer pages unavailable" : undefined};
}

export async function employerStillOpen(job: any) {
  const employer = indiaEmployers.find(e => e.id === job?.sourceId);
  if (!employer) return true;
  const url = job.official_application_url;
  if (typeof url !== "string" || !url.startsWith(new URL(employer.portal).origin + "/") ||
      !/^\/(en\/)?job\/[\w%-]+\/[\w%-]+\/\d+\/\d+\/?$/i.test(new URL(url).pathname)) return false;
  const current = await fetchDetail(employer,url).catch(() => null);
  return !!current?.job && current.job.title === job.title && current.job.organization_name === job.organization_name &&
    current.job.application_end_date === job.application_end_date && current.job.location === job.location;
}
