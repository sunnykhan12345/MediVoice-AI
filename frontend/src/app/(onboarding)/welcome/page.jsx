"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Layers, MessageSquare, Mic } from "lucide-react";
import MediVoiceLogo from "@/components/layout/MediVoiceLogo";
import { useAuth } from "@/context/AuthContext";

const MODES = [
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

export default function WelcomeOnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, saveOnboarding } = useAuth();
  const [selected, setSelected] = useState("multimodal");
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    const modeMap = {
      multimodal: "multimodal",
      "voice-text": "voice_text",
      "text-only": "text_only",
    };
    if (isAuthenticated) {
      setSaving(true);
      try {
        await saveOnboarding({ preferredMode: modeMap[selected] || "multimodal" });
      } catch {
        // Proceed cleanly even if offline
      } finally {
        setSaving(false);
      }
    }
    router.push("/health-information");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F8] px-4 py-10">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#DCE6E3] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <MediVoiceLogo theme="light" />
          <span className="rounded-full bg-[#EAF4F2] px-3 py-1 text-[11.5px] font-semibold text-[#004F52]">
            Step 1 of 3 &bull; Welcome
          </span>
        </div>

        <h1 className="mt-6 font-heading text-[26px] leading-[34px] font-bold text-[#102C3A]">
          Choose your conversation mode
        </h1>
        <p className="mt-2 text-[14.5px] leading-[22px] text-[#53636C]">
          MediVoice AI adapts to how you prefer to share symptoms and review
          next steps.
        </p>

        <div className="mt-6 space-y-3">
          {MODES.map((opt) => {
            const Icon = opt.icon;
            const active = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelected(opt.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? "border-[#167C80] bg-[#EAF4F2]/60"
                    : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? "bg-[#167C80] text-white"
                          : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#167C80]"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                          {opt.title}
                        </span>
                        {opt.badge ? (
                          <span className="rounded-full bg-[#167C80] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                            {opt.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[13px] text-[#53636C]">
                        {opt.description}
                      </p>
                    </div>
                  </div>
                  {active ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#167C80]" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="text-[13.5px] font-semibold text-[#53636C] hover:text-[#102C3A]"
          >
            Skip to Dashboard
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleContinue}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#004F52] disabled:opacity-60"
          >
            <span>{saving ? "Saving..." : "Continue"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
