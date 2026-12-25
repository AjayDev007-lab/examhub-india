"use client";
import { useState } from "react";
import { fetchApi } from "@/lib/api";

export default function DesignSuggestions() {
  const [description, setDescription] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setSuggestions("");
    try {
      const response = await fetchApi("/api/admin/design-suggestions", { method: "POST", body: JSON.stringify({ description }) });
      setSuggestions(response.suggestions);
    } catch (err) { setError(err instanceof Error ? err.message : "Suggestions are unavailable."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
    <section className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Design suggestions</h1>
      <p className="text-slate-400">Describe a page and its usability issues. Review the agent’s recommendations before making changes.</p>
      <form onSubmit={submit} className="space-y-3">
        <label htmlFor="description" className="block font-semibold">Page description</label>
        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} required rows={6} className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3" placeholder="For example, the jobs page has small text and filters are hard to find on mobile." />
        <button disabled={busy || !description.trim()} className="rounded-xl bg-blue-600 px-4 py-2 disabled:opacity-50">{busy ? "Preparing…" : "Request suggestions"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {suggestions && <article className="whitespace-pre-wrap rounded-xl border border-slate-700 p-4">{suggestions}</article>}
    </section>
  </main>;
}