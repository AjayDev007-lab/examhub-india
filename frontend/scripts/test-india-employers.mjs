import assert from "node:assert/strict";
import {indiaEmployers,employerLinks,parseEmployerNotice,employerStillOpen} from "../src/lib/indiaEmployers.ts";
const employer = indiaEmployers[0];
const url = "https://careers.astrazeneca.com/job/chennai/example/123/456";
const now = Date.parse("2027-01-02T08:00:00Z");
const post = {
  "@type":"JobPosting", title:"Example analyst", url, datePosted:"2027-01-01",
  hiringOrganization:{name:"AstraZeneca"}, jobLocation:{address:{addressCountry:"IN",addressLocality:"Chennai"}},
  description:"<b>Closing Date</b></p>05-Jan-2027<p>"
};
const html = item => '<script type="application/ld+json">'+JSON.stringify(item)+'</script>';
const parse = changes => parseEmployerNotice(employer,url,html({...post,...changes}),now);
assert.deepEqual(employerLinks(employer,'<a href="'+url+'"><a href="'+url+'"><a href="https://example.org/job/chennai/example/123/456">'),[url]);
const job = parse({}).job;
assert.equal(job.application_end_date,"2027-01-05T23:59:59+05:30");
assert.equal(parse({description:""}).review.url,url);
assert.equal(parse({validThrough:"2027-02-30"}).review.url,url);
assert.equal(parse({validThrough:"2027-01-01"}),null);
assert.equal(parse({datePosted:"2027-01-03"}),null);
assert.equal(parse({jobLocation:{address:{addressCountry:"UK"}}}),null);
assert.equal(parse({url:"https://example.org"}),null);
assert.equal(parse({hiringOrganization:{name:"Other"}}),null);
assert.equal(await employerStillOpen({...job,official_application_url:"https://example.org"}),false);
console.log("Employer URL, identity, dates, India location and review-only tests passed");
