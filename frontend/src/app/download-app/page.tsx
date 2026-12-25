import Link from "next/link";
import { ArrowLeft, Download, Smartphone } from "lucide-react";

export const dynamic = "force-dynamic";

function androidDownloadUrl(): string | null {
  const value = process.env.MOBILE_ANDROID_DOWNLOAD_URL?.trim() ||
    "https://expo.dev/artifacts/eas/WnptxN-VH6xTnr32DNcW3qGOYdN4nbmrEU5CaS_ruDs.apk";
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch { return null; }
}

export default function DownloadAppPage() {
  const downloadUrl = androidDownloadUrl();
  return <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
    <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-300"><ArrowLeft size={16} /> Back to home</Link>
    <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-9">
      <div className="inline-flex rounded-2xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><Smartphone size={28} /></div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">ExamHub India for Android</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Get the mobile app to explore exam and job updates on your phone.</p>
      </div>
      {downloadUrl ? <a href={downloadUrl} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"><Download size={18} /> Download Android APK · v1.0.2</a> :
        <p role="status" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">The Android download is currently unavailable. Please check back later.</p>}
      <p className="text-sm text-slate-500 dark:text-slate-400">An Android APK is intended for Android devices. iPhone users can continue using the mobile website.</p>
      <Link href="/" className="text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300">Continue to website</Link>
    </section>
  </div>;
}
