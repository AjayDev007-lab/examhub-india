"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { BrandMark } from "@/components/BrandLogo";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || loginSuccess) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchApi("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      // The server determines the role and issues the session cookie.
      if (res.user_type === "admin") {
        localStorage.setItem("examhub_admin_user", JSON.stringify(res.user));
        setLoginSuccess(true);
        window.location.assign("/admin/dashboard");
      } else {
        localStorage.setItem("examhub_user", JSON.stringify(res.user));
        setLoginSuccess(true);
        window.location.assign("/dashboard");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "We could not sign you in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080708] px-4 py-8 text-white sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-rose-700/20 blur-[140px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 bottom-0 h-[30rem] w-[30rem] rounded-full bg-fuchsia-900/20 blur-[150px]" />

      <div className="relative z-10 w-full max-w-6xl">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" aria-label="Exam Signal IN home" className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">
            <BrandMark size={42} />
            <span>
              <span className="block text-sm font-extrabold tracking-wide text-white sm:text-base">EXAM SIGNAL <span className="text-pink-400">IN</span></span>
              <span className="block text-[10px] font-medium tracking-wide text-white/45">Your student information hub</span>
            </span>
          </Link>
          <Link href="/" className="rounded-lg px-3 py-2 text-xs font-semibold text-white/60 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">Back to home</Link>
        </header>

        <section className="grid overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111012]/90 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:min-h-[610px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#181317] via-[#181116] to-[#3c0a25] p-7 sm:p-10 lg:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-12 h-80 w-80 rounded-full bg-pink-600/25 blur-[100px]" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[-5rem] top-10 h-56 w-56 rounded-full border border-pink-200/10" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[-2rem] top-22 h-44 w-44 rounded-full border border-pink-200/[0.08]" />

            <div className="relative z-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-200/80">
              <Sparkles className="h-4 w-4 text-pink-400" /> One account, your whole journey
            </div>

            <div className="relative z-10 mt-10 lg:mt-0">
              <div className="mb-7 hidden h-44 w-44 items-center justify-center rounded-full border border-pink-100/10 bg-black/10 shadow-[0_0_70px_rgba(236,72,153,0.12)] sm:flex">
                <div className="flex h-32 w-32 items-center justify-center rounded-full border border-pink-300/15 bg-gradient-to-br from-white/[0.07] to-pink-500/[0.06]">
                  <GraduationCap className="h-16 w-16 text-pink-200 drop-shadow-[0_0_20px_rgba(244,114,182,0.55)]" strokeWidth={1.2} />
                </div>
              </div>
              <h1 className="max-w-lg text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.7rem]">Welcome back to your next big step.</h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/60 sm:text-base sm:leading-7">Keep your exam plans, results, saved opportunities, and important dates together in one simple space.</p>
            </div>

            <div className="relative z-10 mt-9 grid grid-cols-2 gap-3 sm:mt-12">
              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-3.5 backdrop-blur sm:p-4">
                <BookOpen className="mb-2 h-4 w-4 text-pink-300" />
                <p className="text-xs font-bold text-white">Student workspace</p>
                <p className="mt-1 text-[10px] leading-4 text-white/45">Your saved exams and alerts</p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-3.5 backdrop-blur sm:p-4">
                <ShieldCheck className="mb-2 h-4 w-4 text-pink-300" />
                <p className="text-xs font-bold text-white">Admin workspace</p>
                <p className="mt-1 text-[10px] leading-4 text-white/45">Available to authorized admins</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center p-5 sm:p-9 lg:p-12">
            <div className="w-full max-w-sm">
              <div className="mb-8 text-center">
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-500/[0.08] shadow-[0_0_35px_rgba(236,72,153,0.12)]">
                  <LockKeyhole className="h-5 w-5 text-pink-300" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-400">Sign in</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">Welcome back</h2>
                <p className="mt-2 text-xs leading-5 text-white/50">Use the same sign-in for student and admin accounts.</p>
              </div>

              {errorMsg && <div role="alert" className="mb-5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-xs leading-5 text-rose-200">{errorMsg}</div>}
              {loginSuccess && <div role="status" className="mb-5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">Signed in. Opening your workspace…</div>}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-identifier" className="mb-2 block text-xs font-semibold text-white/75">Student or admin ID / email</label>
                  <div className="relative">
                    <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                    <input id="login-identifier" type="text" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Enter your ID or email" className="min-h-12 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label htmlFor="login-password" className="text-xs font-semibold text-white/75">Password</label>
                    <Link href="/auth/forgot-password" className="text-[11px] font-semibold text-pink-300 hover:text-pink-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">Forgot password?</Link>
                  </div>
                  <div className="relative">
                    <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                    <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="min-h-12 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-3 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  </div>
                </div>

                <button type="submit" disabled={loading || loginSuccess} className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(219,39,119,0.24)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111012] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Signing in…</> : <>Sign in <ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.16em] text-white/25"><span className="h-px flex-1 bg-white/[0.08]" />New to Exam Signal IN?<span className="h-px flex-1 bg-white/[0.08]" /></div>
              <Link href="/auth/register" className="flex min-h-12 w-full items-center justify-center rounded-xl border border-white/[0.13] bg-white/[0.025] px-4 py-3 text-sm font-semibold text-white/85 transition hover:border-pink-300/40 hover:bg-pink-500/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">Create a student account</Link>

              <p className="mt-6 text-center text-[10px] leading-5 text-white/35">Exam Signal IN is an independent education information guide. Admin access is granted by the server according to your account role.</p>
              <p className="mt-4 text-center text-[10px] text-white/30"><Link href="/terms" className="underline underline-offset-2 hover:text-white/60">Terms</Link><span className="mx-2">·</span><Link href="/privacy" className="underline underline-offset-2 hover:text-white/60">Privacy</Link></p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
