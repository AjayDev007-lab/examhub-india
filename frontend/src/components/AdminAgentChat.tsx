"use client";
import { useRef, useState } from "react";
import AgentMascot from "@/components/AgentMascot";
import { Bot, X } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function AdminAgentChat() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [messages, setMessages] = useState<{ role: "admin" | "agent"; text: string }[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function send(event: React.FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setMessages(m => [...m, { role: "admin", text: message }]);
    setText(""); setBusy(true); setError("");
    try {
      const result = await fetchApi("/api/admin/agent-chat", { method: "POST", body: JSON.stringify({ message }) });
      setMessages(m => [...m, { role: "agent", text: result.reply }]);
    } catch (err) { setError(err instanceof Error ? err.message : "Agent unavailable."); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Open admin AI agent chat" className="fixed bottom-6 right-6 z-40 flex flex-col items-center rounded-xl font-semibold text-white"><AgentMascot /><span className="rounded-full bg-blue-600 px-3 py-2 shadow-lg">AI Agent Chat</span></button>
    <dialog ref={dialog} aria-labelledby="agent-chat-title" className="m-auto w-[min(92vw,480px)] rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 backdrop:bg-black/60">
      <header className="flex items-center justify-between"><h2 id="agent-chat-title" className="flex items-center gap-2 text-xl font-bold"><Bot /> Admin AI Agent</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close chat"><X /></button></header>
      <p className="mt-1 text-sm text-slate-400">Ask the agent a question. This chat is for admin use.</p>
      <div role="log" aria-live="polite" className="my-4 max-h-[45vh] min-h-32 space-y-3 overflow-y-auto">
        {!messages.length && <p className="text-slate-400">Hello! What would you like help with?</p>}
        {messages.map((m, i) => <div key={i} className={m.role === "admin" ? "rounded-xl bg-blue-900 p-3" : "rounded-xl bg-slate-800 p-3"}><p className="text-xs text-slate-300">{m.role === "admin" ? "You" : "Agent"}</p><p className="whitespace-pre-wrap break-words">{m.text}</p></div>)}
        {busy && <p>Agent is responding…</p>}
      </div>
      {error && <p role="alert" className="mb-2 text-sm text-amber-300">{error}</p>}
      <form onSubmit={send} className="flex gap-2"><input aria-label="Message the agent" value={text} onChange={e => setText(e.target.value)} maxLength={3000} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2" placeholder="Ask the agent…" />
        <button disabled={busy || !text.trim()} className="rounded-lg bg-blue-600 px-4 disabled:opacity-50">Send</button></form>
    </dialog>
  </>;
}