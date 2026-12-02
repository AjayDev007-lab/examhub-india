"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, Phone, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { BrandMark } from "@/components/BrandLogo";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || registerSuccess) return;
    if (password !== confirmPassword) {
      setErrorMsg("Your passwords do not match.");
      return;
    }
    if (!termsAccepted) {
      setErrorMsg("Please accept the Terms and Privacy Policy to create your account.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchApi("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          mobile: mobile.trim() || undefined,
          password,
          password_confirm: confirmPassword,
        }),
      });
      if (res.user) localStorage.setItem("examhub_user", JSON.stringify(res.user));
      setRegisterSuccess(true);
      window.location.assign("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "We could not create your account. Please try again.");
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

        <section className="grid overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111012]/90 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:min-h-[660px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#181317] via-[#181116] to-[#3c0a25] p-7 sm:p-10 lg:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-12 h-80 w-80 rounded-full bg-pink-600/25 blur-[100px]" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[-5rem] top-10 h-56 w-56 rounded-full border border-pink-200/10" />
            <div className="relative z-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-200/80"><Sparkles className="h-4 w-4 text-pink-400" /> Start with a free account</div>
            <div className="relative z-10 mt-8 lg:mt-0">
              <div className="mb-7 hidden h-44 w-44 items-center justify-center rounded-full border border-pink-100/10 bg-black/10 shadow-[0_0_70px_rgba(236,72,153,0.12)] sm:flex">
                <div className="flex h-32 w-32 items-center justify-center rounded-full border border-pink-300/15 bg-gradient-to-br from-white/[0.07] to-pink-500/[0.06]"><GraduationCap className="h-16 w-16 text-pink-200 drop-shadow-[0_0_20px_rgba(244,114,182,0.55)]" strokeWidth={1.2} /></div>
              </div>
              <h1 className="max-w-lg text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.7rem]">Make your exam journey easier to manage.</h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/60 sm:text-base sm:leading-7">Save opportunities, keep an eye on important dates, and bring your study planning into one personal workspace.</p>
            </div>
            <div className="relative z-10 mt-9 space-y-3 sm:mt-12">
              <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/20 p-3.5 text-xs text-white/70"><ShieldCheck className="h-4 w-4 shrink-0 text-pink-300" />Your account is private to you</div>
              <p className="pl-1 text-[10px] leading-5 text-white/35">Exam Signal IN is an independent education information guide, not a government authority.</p>
            </div>
          </div>

          <div className="flex items-center justify-center p-5 sm:p-9 lg:p-12">
            <div className="w-full max-w-sm">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-500/[0.08] shadow-[0_0_35px_rgba(236,72,153,0.12)]"><UserRound className="h-5 w-5 text-pink-300" /></div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-400">Create account</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">Join Exam Signal IN</h2>
                <p className="mt-2 text-xs leading-5 text-white/50">Create a free student account to get started.</p>
              </div>

              {errorMsg && <div role="alert" className="mb-4 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-xs leading-5 text-rose-200">{errorMsg}</div>}
              {registerSuccess && <div role="status" className="mb-4 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">Account created. Opening your student workspace…</div>}

              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-white/75">Full name</label>
                  <div className="relative"><UserRound aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input id="reg-name" type="text" autoComplete="name" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" className="min-h-11 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-2.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" /></div>
                </div>
                <div>
                  <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-white/75">Email address</label>
                  <div className="relative"><Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input id="reg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="min-h-11 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-2.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" /></div>
                </div>
                <div>
                  <label htmlFor="reg-mobile" className="mb-1.5 block text-xs font-semibold text-white/75">Mobile number <span className="font-normal text-white/35">(optional)</span></label>
                  <div className="relative"><Phone aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input id="reg-mobile" type="tel" autoComplete="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="For future alerts" className="min-h-11 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-2.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" /></div>
                </div>
                <div>
                  <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-white/75">Password</label>
                  <div className="relative"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input id="reg-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className="min-h-11 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-2.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
                </div>
                <div>
                  <label htmlFor="reg-confirm-password" className="mb-1.5 block text-xs font-semibold text-white/75">Confirm password</label>
                  <div className="relative"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input id="reg-confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter it again" className="min-h-11 w-full rounded-xl border border-white/[0.11] bg-white/[0.035] py-2.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-pink-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-pink-400/15" /><button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[11px] leading-5 text-white/55">
                  <input type="checkbox" required checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 rounded border-white/20 bg-white/5 accent-pink-500 focus:ring-pink-400" />
                  <span>I agree to the <Link href="/terms" className="text-pink-300 underline underline-offset-2">Terms</Link> and <Link href="/privacy" className="text-pink-300 underline underline-offset-2">Privacy Policy</Link>.</span>
                </label>
                <button type="submit" disabled={loading || registerSuccess} className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(219,39,119,0.24)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111012] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Creating account…</> : <>Create free account <ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-white/50">Already have an account? <Link href="/auth/login" className="font-semibold text-pink-300 hover:text-pink-200 hover:underline">Sign in</Link></p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
