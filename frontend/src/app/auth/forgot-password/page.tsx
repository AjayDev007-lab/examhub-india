"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, ArrowLeft, ShieldCheck, Compass } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { 
  isFirebaseConfigured, 
  auth, 
  sendPasswordResetEmail, 
  formatFirebaseAuthError 
} from "@/lib/firebase";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [identifier, setIdentifier] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanIdentifier = identifier.trim().toLowerCase();

    if (isFirebaseConfigured && auth && cleanIdentifier.includes("@")) {
      try {
        await sendPasswordResetEmail(auth, cleanIdentifier);
        setSuccessMsg("Password reset email sent! Please check your inbox (and spam folder) for instructions.");
        setLoading(false);
        return;
      } catch (fbErr: any) {
        setErrorMsg(formatFirebaseAuthError(fbErr));
        setLoading(false);
        return;
      }
    }

    try {
      const res = await fetchApi("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      setSuccessMsg(res.message || "Recovery instructions dispatched.");
      if (res.debug_reset_token) {
        setResetToken(res.debug_reset_token);
      }
      setStep("reset");
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to request password recovery. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg("Password must be at least 8 characters");
      return;
    }
    if (!resetToken.trim()) {
      setErrorMsg("Recovery token is required");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetchApi("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: resetToken.trim(),
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      setSuccessMsg(res.message || "Password successfully reset!");
      setTimeout(() => {
        window.location.href = "/auth/login";
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password. Token may be invalid or expired.");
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
          href="/auth/login"
          className="text-xs font-semibold text-[#62748C] hover:text-[#152B4B] transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>
      </header>

      {/* Main Card */}
      <main className="max-w-md w-full mx-auto">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold text-[#152B4B] tracking-tight">
              {step === "request" ? "Reset your password" : "Create new password"}
            </h1>
            <p className="text-xs sm:text-sm text-[#62748C]">
              {step === "request"
                ? "Enter your registered email address and we'll send you recovery steps"
                : "Enter your recovery token and new secure password"}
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
                <p className="font-semibold">Unable to process request</p>
                <p className="text-red-700 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-semibold leading-relaxed">{successMsg}</p>
            </div>
          )}

          {step === "request" ? (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div>
                <label htmlFor="reset-identifier" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                  <input
                    id="reset-identifier"
                    type="email"
                    autoComplete="email"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#245FDB] hover:bg-[#1E4FBD] text-white font-semibold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending instructions...</span>
                  </>
                ) : (
                  <>
                    <span>Send recovery instructions</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="token-input" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                  Recovery token
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                  <input
                    id="token-input"
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Enter received token"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-new-password" className="block text-xs font-semibold text-[#152B4B] mb-1.5">
                  Confirm new password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#8A9BA8] pointer-events-none" aria-hidden="true" />
                  <input
                    id="confirm-new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D5DDE5] bg-white text-[#152B4B] placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#245FDB] focus:border-transparent transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#245FDB] hover:bg-[#1E4FBD] text-white font-semibold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Resetting password...</span>
                  </>
                ) : (
                  <>
                    <span>Save new password</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#E2E8F0] text-center text-xs text-[#62748C]">
            <span>Remembered your password? </span>
            <Link
              href="/auth/login"
              className="font-semibold text-[#245FDB] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto pt-6 text-center text-[11px] text-[#8A9BA8] leading-relaxed">
        ExamHub India · Independent Education Portal.
      </footer>
    </div>
  );
}
