import Link from "next/link";
import { ExternalLink, Mail, MessageCircle, ShieldAlert } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export default function ContactPage() {
  const email = SITE_CONFIG.social.email;

  return (
    <main className="min-h-[70vh] bg-[#F6F8FC] px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-bold text-blue-700">CONTACT</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#152B4B] sm:text-4xl">How can we help?</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">Send feedback about this website, report a broken link, or ask about your account. For exam, result, or recruitment decisions, contact the authority that issued the notice.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a href={`mailto:${email}?subject=${encodeURIComponent("Exam Signal IN support")}`} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md">
            <Mail className="h-6 w-6 text-blue-700" aria-hidden="true" />
            <h2 className="mt-4 font-bold text-slate-900">Email support</h2>
            <p className="mt-1 break-all text-sm text-blue-700">{email}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-600">Open your email app <ExternalLink className="h-3.5 w-3.5" /></span>
          </a>
          <Link href="/official-websites" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md">
            <MessageCircle className="h-6 w-6 text-blue-700" aria-hidden="true" />
            <h2 className="mt-4 font-bold text-slate-900">Contact an exam authority</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Find the authority’s website and use its published contact details for application, result, or eligibility questions.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">Browse source links <ExternalLink className="h-3.5 w-3.5" /></span>
          </Link>
        </div>

        <div className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p><strong>Privacy tip:</strong> Don’t email passwords, OTPs, payment details, or full identity documents. Exam Signal IN is an independent information website and cannot access or change authority records.</p>
        </div>
      </div>
    </main>
  );
}
