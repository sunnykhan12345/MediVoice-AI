"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  ShieldCheck,
} from "lucide-react";
import MediVoiceLogo from "@/components/layout/MediVoiceLogo";
import { useAuth } from "@/context/AuthContext";

const MODE_OPTIONS = [
  {
    id: "multimodal",
    title: "Full Multimodal",
    badge: "Recommended",
    description:
      "Combine natural voice, text follow-ups, and symptom photos in one continuous session.",
    icon: Layers,
  },
  {
    id: "voice-text",
    title: "Voice & Text",
    badge: null,
    description:
      "Speak hands-free with real-time transcription and written clinical summaries.",
    icon: Mic,
  },
  {
    id: "text-only",
    title: "Text Only",
    badge: null,
    description:
      "Quiet, structured written symptom check-ins whenever audio is inconvenient.",
    icon: MessageSquare,
  },
];

function AuthScreenInner({ defaultTab }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register } = useAuth();
  const modeParam = searchParams.get("mode");
  const initialMode =
    modeParam === "signin"
      ? "signin"
      : modeParam === "signup"
        ? "signup"
        : defaultTab || "signup";

  const [tab, setTab] = useState(initialMode);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredMode, setPreferredMode] = useState("multimodal");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const mapMode = (mode) =>
    mode === "voice-text"
      ? "voice_text"
      : mode === "text-only"
        ? "text_only"
        : "multimodal";

  const handlePrimarySubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (tab === "signup" && step === 1) {
      if (!fullName.trim() || !email.trim() || password.length < 8) {
        setErrorMessage(
          "Please enter your full name, email, and a password of at least 8 characters."
        );
        return;
      }
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      if (tab === "signup") {
        await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          preferredMode: mapMode(preferredMode),
        });
        router.push("/welcome");
      } else {
        await login({
          email: email.trim(),
          password,
        });
        router.push("/dashboard");
      }
    } catch (err) {
      setErrorMessage(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F9F8] lg:grid-cols-2">
      {/* Left Dark Navy Editorial Panel */}
      <section className="flex flex-col justify-between bg-[#102C3A] px-6 py-8 text-white sm:px-12 sm:py-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/">
            <MediVoiceLogo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-[13px] font-medium text-white/90 transition-colors duration-150 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Back to Home
          </Link>
        </div>

        <div className="my-10 max-w-[500px]">
          <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#EAF4F2]">
            SECURE MEMBER ACCESS
          </div>
          <h1 className="mt-3 font-heading text-[32px] leading-[38px] font-bold tracking-[-0.5px] text-white sm:text-[42px] sm:leading-[50px] sm:tracking-[-0.8px]">
            Calm, intelligent health conversations.
          </h1>
          <p className="mt-4 text-[16px] leading-[26px] text-white/80">
            Talk naturally, share symptom photos, and receive thoughtful AI
            health guidance in one private workspace.
          </p>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#167C80] text-white">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <div className="text-[13.5px] font-semibold text-white">
                    Private Multimodal Workspace
                  </div>
                  <div className="text-[12px] text-white/70">
                    Voice &bull; Visual Check &bull; Visit Prep
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                Encrypted
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-left">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-[11px] text-white/65">Voice AI</div>
                <div className="mt-1 text-[13px] font-semibold text-white">
                  Real-time
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-[11px] text-white/65">Context</div>
                <div className="mt-1 text-[13px] font-semibold text-white">
                  Session memory
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-[11px] text-white/65">Control</div>
                <div className="mt-1 text-[13px] font-semibold text-white">
                  Member owned
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[13px] leading-[20px] text-white/70">
          Informational support only &mdash; not a medical diagnosis or
          substitute for a clinician.
        </p>
      </section>

      {/* Right White Onboarding Form */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[460px] rounded-2xl border border-[#DCE6E3] bg-white p-6 shadow-[0_12px_32px_-12px_rgba(16,44,58,0.06)] sm:p-8">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-6 grid grid-cols-2 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "signup"}
              onClick={() => {
                setTab("signup");
                setStep(1);
              }}
              className={`rounded-lg py-2 text-[14px] font-semibold transition-colors duration-150 ${
                tab === "signup"
                  ? "bg-white text-[#102C3A] shadow-xs"
                  : "text-[#53636C] hover:text-[#102C3A]"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "signin"}
              onClick={() => {
                setTab("signin");
                setStep(1);
              }}
              className={`rounded-lg py-2 text-[14px] font-semibold transition-colors duration-150 ${
                tab === "signin"
                  ? "bg-white text-[#102C3A] shadow-xs"
                  : "text-[#53636C] hover:text-[#102C3A]"
              }`}
            >
              Sign In
            </button>
          </div>

          {tab === "signup" && (
            <div className="mb-5 flex items-center justify-between text-[12.5px]">
              <span className="font-semibold text-[#167C80]">
                {step === 1
                  ? "Step 1 of 2 • Create Account"
                  : "Step 2 of 2 • Choose Your Mode"}
              </span>
              <span className="text-[#53636C]">Takes under 1 minute</span>
            </div>
          )}

          {step === 1 ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    tab === "signup" ? setStep(2) : router.push("/dashboard")
                  }
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8]"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.4 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3.1z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.4 0 3.3 2.6 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() =>
                    tab === "signup" ? setStep(2) : router.push("/dashboard")
                  }
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8]"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                  Apple
                </button>
              </div>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#DCE6E3]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C]">
                  OR WITH EMAIL
                </span>
                <div className="h-px flex-1 bg-[#DCE6E3]" />
              </div>

              <form onSubmit={handlePrimarySubmit} className="space-y-4">
                {errorMessage ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
                  >
                    {errorMessage}
                  </div>
                ) : null}
                {tab === "signup" && (
                  <div>
                    <label
                      htmlFor="full-name"
                      className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]"
                    >
                      Full Name
                    </label>
                    <input
                      id="full-name"
                      type="text"
                      placeholder="Maya Patel"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email-address"
                    className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]"
                  >
                    Email Address
                  </label>
                  <input
                    id="email-address"
                    type="email"
                    placeholder="maya.patel@example.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 pr-10 text-[14.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-2.5 flex items-center text-[#53636C] hover:text-[#102C3A]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full rounded-lg bg-[#167C80] px-4 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52] disabled:opacity-60"
                >
                  {submitting
                    ? "Signing in..."
                    : tab === "signup"
                      ? "Continue to Preferences"
                      : "Sign In to Workspace"}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handlePrimarySubmit} className="space-y-4">
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
                >
                  {errorMessage}
                </div>
              ) : null}
              <p className="text-[14px] leading-[21px] text-[#53636C]">
                Select how you prefer to interact with MediVoice AI. You can
                switch modes anytime in Settings.
              </p>

              <div className="space-y-3">
                {MODE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = preferredMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPreferredMode(opt.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors duration-150 ${
                        selected
                          ? "border-[#167C80] bg-[#EAF4F2]/60"
                          : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              selected
                                ? "bg-[#167C80] text-white"
                                : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#167C80]"
                            }`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                                {opt.title}
                              </span>
                              {opt.badge ? (
                                <span className="rounded-full bg-[#167C80] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                                  {opt.badge}
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-[13px] leading-[19px] text-[#53636C]">
                              {opt.description}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <CheckCircle2
                            className="h-5 w-5 shrink-0 text-[#167C80]"
                            strokeWidth={1.75}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-lg border border-[#DCE6E3] bg-white px-4 py-3 text-[14px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-[#167C80] px-4 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52] disabled:opacity-60"
                >
                  {submitting ? "Creating Workspace..." : "Enter MediVoice Workspace"}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#53636C]">
            <Lock className="h-3.5 w-3.5 text-[#167C80]" strokeWidth={1.75} />
            <span>
              Protected with end-to-end encryption &bull;{" "}
              <Link
                href="/settings/privacy"
                className="underline hover:text-[#102C3A]"
              >
                Privacy Policy
              </Link>{" "}
              &amp;{" "}
              <Link
                href="/settings/privacy"
                className="underline hover:text-[#102C3A]"
              >
                Terms
              </Link>
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function AuthScreen({ defaultTab = "signup" }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F9F8] text-[#53636C]">
          Loading MediVoice access...
        </div>
      }
    >
      <AuthScreenInner defaultTab={defaultTab} />
    </Suspense>
  );
}
