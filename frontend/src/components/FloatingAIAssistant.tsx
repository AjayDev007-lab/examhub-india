"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AssistantAction } from "@/lib/clientAssistantGuide";
import { Bot, ExternalLink, RotateCcw, Send, ShieldCheck, Sparkles, X } from "lucide-react";

type Citation = { title: string; url: string; source?: string };
type Message = { role: "user" | "assistant"; text: string; time: string; citations?: Citation[]; actions?: AssistantAction[] };
const timeNow = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const greeting: Message = {
  role: "assistant",
  text: "Namaste! I can help you explore exams, eligibility, official portals and study plans. What would you like to know?",
  time: "Welcome",
};
const suggestions = [
  "What exams can I apply for with a B.Tech?",
  "Explain UPSC eligibility",
  "How do I prepare for SSC CGL?",
  "Find the official NEET portal",
];

export default function FloatingAIAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (panel.current) panel.current.scrollTop = panel.current.scrollHeight;
  }, [messages, loading, open, failed]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);

  async function send(value: string, retry = false) {
    const text = value.trim().slice(0, 2000);
    if (!text || inFlight.current) return;
    inFlight.current = true;
    setFailed("");
    if (!retry) setMessages(previous => [...previous, { role: "user", text, time: timeNow() }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, pathname, previousTopic: /\b(job|jobs|vacancy|vacancies)\b/i.test(messages.filter(m => m.role === "user").at(-1)?.text || "") ? "jobs" : "" }),
        signal: AbortSignal.timeout(35000),
      });
      if (!response.ok) throw new Error("Assistant unavailable");
      const data = await response.json();
      if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Empty response");
      const citations: Citation[] = Array.isArray(data.citations)
        ? data.citations.filter((c: Citation) => c && typeof c.title === "string" && typeof c.url === "string" && /^https?:\/\//i.test(c.url))
        : [];
      const actions: AssistantAction[] = Array.isArray(data.actions) ? data.actions.filter((a: AssistantAction) => a && typeof a.label === "string" && typeof a.href === "string" && a.href.startsWith("/") && !a.href.startsWith("//")) : [];
      setMessages(previous => [...previous, { role: "assistant", text: data.answer, citations, actions, time: timeNow() }]);
    } catch {
      setFailed(text);
    } finally {
      inFlight.current = false;
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return null;

  return (
    <>
      {open && (
        <section role="dialog" aria-label="ExamHub AI Assistant"
          className="fixed bottom-20 right-3 z-50 flex h-[min(680px,calc(100dvh-105px))] w-[calc(100vw-24px)] max-w-[440px] flex-col overflow-hidden rounded-3xl border border-slate-300 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#101e36] dark:text-slate-100 sm:right-6">
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#17335f] to-[#285bea] px-4 py-4 text-white">
            <span className="rounded-xl bg-white/15 p-2.5"><Bot className="h-5 w-5 text-amber-300" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold">ExamHub AI Assistant</h2>
              <p className="text-xs text-blue-100">Exam and career guidance</p>
            </div>
            <button type="button" aria-label="Clear conversation" title="Clear conversation" disabled={loading}
              onClick={() => { setMessages([greeting]); setFailed(""); setInput(""); }}
              className="rounded-lg p-2 hover:bg-white/15 disabled:opacity-40"><RotateCcw className="h-4 w-4" /></button>
            <button type="button" aria-label="Close assistant" onClick={() => { setOpen(false); trigger.current?.focus(); }}
              className="rounded-lg p-2 hover:bg-white/15"><X className="h-5 w-5" /></button>
          </header>
          <div className="flex items-start gap-2 bg-blue-50 px-4 py-2.5 text-xs text-blue-800 dark:bg-[#192d50] dark:text-blue-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Confirm eligibility and dates on the official notice before applying.</span>
          </div>
          <div ref={panel} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[90%] rounded-2xl p-3 text-sm leading-relaxed ${message.role === "user"
                  ? "rounded-tr-sm bg-blue-600 text-white"
                  : "rounded-tl-sm border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"}`}>
                  <p className="whitespace-pre-wrap break-words">{message.text.replace(/\*\*/g, "")}</p>
                  {!!message.actions?.length && <div className="mt-3 flex flex-wrap gap-2">
                    {message.actions.map(action => <Link key={action.href} href={action.href} onClick={() => setOpen(false)}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">{action.label} →</Link>)}
                  </div>}
                  {!!message.citations?.length && <div className="mt-3 space-y-1 border-t border-slate-300/60 pt-2 dark:border-slate-600">
                    <p className="text-xs font-semibold">Official references</p>
                    {message.citations.map((citation, i) => <a key={i} href={citation.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-start gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300">
                      <span>{citation.title}</span><ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                    </a>)}
                  </div>}
                  <p className="mt-1 text-right text-[10px] opacity-70">{message.time}</p>
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-slate-500 dark:text-slate-300">Preparing your response…</p>}
            {failed && <div role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              The assistant could not respond. <button type="button" onClick={() => void send(failed, true)} className="font-bold underline">Retry</button>
            </div>}
          </div>
          {messages.length === 1 && <div className="flex flex-wrap gap-2 px-4 pb-3">
            {suggestions.map(q => <button key={q} type="button" onClick={() => void send(q)}
              className="rounded-full border border-blue-200 px-3 py-1.5 text-left text-xs font-medium text-blue-700 hover:bg-blue-50 dark:border-slate-600 dark:text-blue-300 dark:hover:bg-slate-800">{q}</button>)}
          </div>}
          <form onSubmit={event => { event.preventDefault(); void send(input); }}
            className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-700">
            <input ref={inputRef} value={input} maxLength={2000} onChange={event => setInput(event.target.value)}
              placeholder="Ask about exams or study plans…" aria-label="Your question"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
            <button type="submit" aria-label="Send question" disabled={!input.trim() || loading}
              className="rounded-xl bg-blue-600 p-3 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
      <button ref={trigger} type="button" aria-label={open ? "Close AI assistant" : "Open AI assistant"} aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-[#17335f] text-white shadow-lg sm:bottom-6 sm:right-6">
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5 text-amber-300" />}
      </button>
    </>
  );
}
