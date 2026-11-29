"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck, Compass } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || loginSuccess) return;

    const emailClean = email.trim().toLowerCase();
    if (!emailClean) {
      setErrorMsg("Please enter your email address.");
      return;
    }

    if (!emailClean.includes("@") || !emailClean.includes(".")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetchApi("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: emailClean, password }),
      });

      const isUserAdmin = res.user_type === "admin" || res.user?.role === "SUPER_ADMIN";
      if (isUserAdmin) {
        localStorage.setItem("examhub_admin_user", JSON.stringify(res.user));
        setLoginSuccess(true);
        setTimeout(() => {
          window.location.href = "/admin/dashboard";
        }, 800);
      } else {
        localStorage.setItem("examhub_user", JSON.stringify(res.user));
        setLoginSuccess(true);
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 800);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed. Please verify your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFD] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Header */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between pb-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-[#245FDB] text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:bg-[#1E4FBD] transition-colors">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-[#152B4B] text-base tracking-tight block">ExamHub India</span>
            <span className="text-[10px] text-[#62748C] block -mt-0.5">Independent Educational Guide</span>
          </div>
        </Link>
        <Link
          href="/"
          className="text-xs font-semibold text-[#62748C] hover:text-[#152B4B] transition-colors"
        >
          Back to home
        </Link>
      </header>

      {/* Main Login Card */}
      <main className="max-w-md w-full mx-auto">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
          {/* Title and Subtitle */}
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold text-[#152B4B] tracking-tight">Sign in to your account</h1>
            <p className="text-xs sm:text-sm text-[#62748C]">
              Access your saved exams, job alerts, and study bookmarks
            </p>
          </div>

          {/* Independent Guide Disclaimer Banner */}
          <div className="rounded-xl bg-[#F0F5FB] border border-[#D9E4F2] p-3 text-xs text-[#526983] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#245FDB] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              ExamHub India is an independent student information guide and is <strong>not</strong> affiliated with any government recruitment body or exam authority.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2.5 animate-fadeIn"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Unable to sign in</p>
                <p className="text-red-700 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {loginSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <p className="font-semibold">Sign in successful. Redirecting to your dashboard...</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#152B4B]">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium text-[#245FDB] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-3 text-[#8A9BA8] hover:text-[#152B4B] p-0.5 rounded transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || loginSuccess}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#245FDB] hover:bg-[#1E4FBD] text-white font-semibold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="pt-4 border-t border-[#E2E8F0] text-center text-xs text-[#62748C]">
            <span>Don't have an account yet? </span>
            <Link
              href="/auth/register"
              className="font-semibold text-[#245FDB] hover:underline"
            >
              Create free account
            </Link>
          </div>
        </div>
      </main>

      {/* Bottom disclaimer */}
      <footer className="max-w-md w-full mx-auto pt-6 text-center text-[11px] text-[#8A9BA8] leading-relaxed">
        ExamHub India · Independent Education Portal.
        <br />
        By signing in you agree to our{" "}
        <Link href="/terms" className="underline hover:text-[#152B4B]">Terms</Link> and{" "}
        <Link href="/privacy" className="underline hover:text-[#152B4B]">Privacy Policy</Link>.
      </footer>
    </div>
  );
}
