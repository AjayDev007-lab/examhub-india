// Only accept direct links to Zoho Corporation's own published career pages.
export function zohoReviewLinks(html: string) {
  const links = new Map<string, { title: string; url: string }>();
  const opening = /<a\b[^>]*\shref=["'](https:\/\/careers\.zohocorp\.com\/jobs\/careers\/(\d+)\/[\w%-]+)(?:\?[^"']*)?["'][^>]*>\s*([^<>]{1,160})\s*<\/a>/gi;
  for (const [, url, id, title] of html.matchAll(opening)) {
    if (title.trim()) links.set(id, { title: title.trim(), url });
    if (links.size >= 10) break;
  }
  return Array.from(links.values());
}
