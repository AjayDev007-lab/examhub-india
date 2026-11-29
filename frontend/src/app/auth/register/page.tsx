"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, Mail, User, Phone, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck, Compass } from "lucide-react";
import { fetchApi } from "@/lib/api";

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

  // Password strength calculation
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: "Empty", color: "bg-slate-200" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd)) score++;

    switch (score) {
      case 1:
        return { score: 1, label: "Weak", color: "bg-red-500" };
      case 2:
        return { score: 2, label: "Fair", color: "bg-amber-500" };
      case 3:
        return { score: 3, label: "Good", color: "bg-blue-500" };
      case 4:
        return { score: 4, label: "Strong", color: "bg-emerald-500" };
      default:
        return { score: 0, label: "Too short", color: "bg-red-400" };
    }
  };

  const strength = getPasswordStrength(password);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || registerSuccess) return;

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    if (!termsAccepted) {
      setErrorMsg("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const emailClean = email.trim().toLowerCase();

    try {
      const res = await fetchApi("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: emailClean,
          mobile: mobile.trim() || undefined,
          password,
          password_confirm: confirmPassword,
        }),
      });

      if (res.user) {
        localStorage.setItem("examhub_user", JSON.stringify(res.user));
      }

      setRegisterSuccess(true);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || "Registration failed. Please check your details and try again.");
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

      {/* Main Register Card */}
      <main className="max-w-md w-full mx-auto">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold text-[#152B4B] tracking-tight">Create your account</h1>
            <p className="text-xs sm:text-sm text-[#62748C]">
              Track upcoming exams, deadlines, results, and study resources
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
                <p className="font-semibold">Unable to register</p>
                <p className="text-red-700 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {registerSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <p className="font-semibold">Account created successfully! Redirecting to your dashboard...</p>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Full name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Email address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-mobile" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Mobile number <span className="text-slate-400 font-normal">(Optional, for SMS exam alerts)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-mobile"
                  type="tel"
                  autoComplete="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Create password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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

              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#62748C]">
                    <span>Password strength</span>
                    <span className="font-semibold">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} transition-all duration-300`}
                      style={{ width: `${(strength.score / 4) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                Confirm password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-3 text-[#8A9BA8] hover:text-[#152B4B] p-0.5 rounded transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-[#245FDB] focus:ring-[#245FDB]"
                />
                <span className="text-xs text-[#526983] leading-relaxed">
                  I agree to the{" "}
                  <Link href="/terms" target="_blank" className="text-[#245FDB] underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" target="_blank" className="text-[#245FDB] underline">
                    Privacy Policy
                  </Link>
                  . I understand that ExamHub India is an independent guide and not a government body.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || registerSuccess}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#245FDB] hover:bg-[#1E4FBD] text-white font-semibold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create free account</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="pt-4 border-t border-[#E2E8F0] text-center text-xs text-[#62748C]">
            <span>Already have an account? </span>
            <Link
              href="/auth/login"
              className="font-semibold text-[#245FDB] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>

      {/* Bottom disclaimer */}
      <footer className="max-w-md w-full mx-auto pt-6 text-center text-[11px] text-[#8A9BA8] leading-relaxed">
        ExamHub India · Independent Education Portal.
      </footer>
    </div>
  );
}
