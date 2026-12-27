const escapeDate = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function displayDate(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(raw)) return escapeDate(raw);
  const date = new Date(raw.length === 10 ? `${raw}T00:00:00+05:30` : raw);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata"
  }).format(date);
}

function dateRange(start: unknown, end: unknown): string {
  const first = displayDate(start), last = displayDate(end);
  return first && last && first !== last ? `${first} to ${last}` : first || last;
}

export function formatTelegramDates(record: any): string {
  const dates = record.important_dates || {};
  const application = dateRange(dates.application_start || record.application_start_date, dates.application_end || record.application_end_date || record.last_date_to_apply);
  const exam = dateRange(dates.exam_start || dates.exam_start_date || record.exam_start_date || dates.exam_date || record.exam_date, dates.exam_end || dates.exam_end_date || record.exam_end_date);
  const admit = displayDate(dates.admit_card_date || record.admit_card_date);
  const result = displayDate(dates.result_date || record.result_date);
  return [
    application && `📅 <b>Application dates:</b> ${application}`,
    exam && `📝 <b>Exam dates:</b> ${exam}`,
    admit && `🎫 <b>Admit card:</b> ${admit}`,
    result && `📊 <b>Result date:</b> ${result}`
  ].filter(Boolean).join("\n");
}
