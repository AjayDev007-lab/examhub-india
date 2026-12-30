"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Role = "results" | "privateJobs";
type Channel = { role: Role; configured: boolean; ok: boolean; title: string; reason: string; linkedAt?: string | null };
const names: Record<Role, string> = { results: "Results & Dates", privateJobs: "Private Jobs" };

export default function TelegramChannelsPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [challenge, setChallenge] = useState<{ role: Role; text: string; expiresAt: number } | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [updates, setUpdates] = useState<{ id: number | string; noticeDate: string; title: string; organization: string; category: string; source: string; deliveryStatus: string }[]>([]);

  async function refresh() {
    try {
      const res = await fetch("/api/admin/telegram/channels", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Sign in as an administrator." : "Channel status unavailable.");
      const latest: Channel[] = (await res.json()).channels;
      setChannels(latest);
      setChallenge(current => {
        if (!current) return null;
        const linked = latest.find(channel => channel.role === current.role);
        const startedAt = current.expiresAt - 15 * 60 * 1000;
        return linked?.ok && linked.linkedAt && Date.parse(linked.linkedAt) >= startedAt ? null : current;
      });
      setNotice("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Channel status unavailable."); }
  }
  useEffect(() => { void refresh().then(() => loadUpdates()); }, []);

  async function start(role: Role) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/telegram/channels", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role })
      });
      if (!res.ok) throw new Error("Could not start linking. Check Firebase and Telegram webhook configuration.");
      setChallenge({ role, ...await res.json() });
      setNotice("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Linking failed."); }
    finally { setBusy(false); }
  }

  async function loadUpdates() {
    try {
      const res = await fetch("/api/admin/telegram/results", { cache: "no-store" });
      if (!res.ok) throw new Error("Verified updates could not be loaded.");
      const { updates: items, unavailable = [] } = await res.json();
      setUpdates(items);
      const pending = items.filter((item: { deliveryStatus: string }) => item.deliveryStatus === "PENDING_REVIEW").length;
      setNotice((pending ? `${pending} notices awaiting review.` : "No new notices awaiting review.") + (unavailable.length ? " Unavailable sources: " + unavailable.join(", ") : ""));
    } catch (error) { setNotice(error instanceof Error ? error.message : "Updates unavailable."); }
  }

  async function publishUpdate(id: number | string) {
    if (!window.confirm("Have you checked the official notice and dates? Publish to the linked Results channel?")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/telegram/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Delivery was not confirmed. Check the channel before retrying.");
      setUpdates(items => items.filter(item => item.id !== id));
      setNotice("Notice delivered to Telegram.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Delivery unconfirmed."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-3xl space-y-6 p-6 text-slate-100">
    <Link href="/admin/ai" className="text-sm text-blue-400">← AI Website Manager</Link>
    <h1 className="text-2xl font-bold">Telegram Channels</h1>
    <p className="text-slate-300">Link each private channel to the Guardian bot. Add the bot as an administrator with Post Messages permission first.</p>
    {notice && <p role="alert" className="text-amber-300">{notice}</p>}
    {(["results", "privateJobs"] as const).map(role => {
      const channel = channels.find(c => c.role === role);
      return <section key={role} className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-5">
        <h2 className="text-lg font-semibold">{names[role]}</h2>
        <p className={channel?.ok ? "text-emerald-400" : "text-amber-300"}>{channel ? `${channel.reason}${channel.title ? ` · ${channel.title}` : ""}` : "Checking…"}</p>
        <button disabled={busy} onClick={() => void start(role)} className="rounded-lg bg-blue-600 px-4 py-2 font-medium disabled:opacity-50">{channel?.configured ? "Relink channel" : "Link channel"}</button>
        {challenge?.role === role && <div className="space-y-3 rounded-lg bg-slate-800 p-4">
          <p>Post this exact line in the matching Telegram channel within 15 minutes.</p>
          <code className="block break-all select-all text-sm text-cyan-300">{challenge.text}</code>
          <button onClick={() => void refresh()} className="rounded-lg border border-slate-500 px-3 py-2">Check connection</button>
        </div>}
      </section>;
    })}
    <button onClick={() => void refresh()} className="rounded-lg border border-slate-500 px-4 py-2">Refresh status</button>
    <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="text-lg font-semibold">Results &amp; dates</h2>
      <p>Review recent results and time-sensitive notices. Confirm the dates in the official document before publishing.</p>
      <button onClick={() => void loadUpdates()} className="rounded-lg border border-slate-500 px-4 py-2">Refresh notices</button>
      {updates.map(item => <article key={item.id} className="space-y-2 rounded-lg bg-slate-800 p-3">
        <p className="font-medium">{item.title}</p><p className="text-sm text-slate-300">{item.organization} · {item.category} · Notice dated {item.noticeDate}</p>
        <a href={item.source} target="_blank" rel="noreferrer" className="text-sm text-blue-400">Review official notice</a>
        {item.deliveryStatus === "PENDING_REVIEW"
          ? <button disabled={busy} onClick={() => void publishUpdate(item.id)} className="block rounded-lg bg-blue-600 px-3 py-2 disabled:opacity-50">Approve and publish</button>
          : <p className="text-sm text-slate-300">Delivery status: {item.deliveryStatus === "SENT" ? "Sent" : "Unconfirmed — review before retrying"}</p>}
      </article>)}
    </section>
  </main>;
}
