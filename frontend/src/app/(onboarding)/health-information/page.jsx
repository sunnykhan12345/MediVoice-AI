"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import MediVoiceLogo from "@/components/layout/MediVoiceLogo";
import { VOICE_LANGUAGES } from "@/constants/languages";
import { useAuth } from "@/context/AuthContext";

export default function HealthInformationOnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, saveOnboarding } = useAuth();
  const [focusArea, setFocusArea] = useState("Respiratory & Skin");
  const [allergies, setAllergies] = useState("Penicillin, Latex");
  const [language, setLanguage] = useState("English (US)");
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    if (isAuthenticated) {
      setSaving(true);
      try {
        await saveOnboarding({
          primaryFocus: focusArea,
          knownAllergies: allergies,
          preferredLanguage: language,
        });
      } catch {
        // Proceed cleanly
      } finally {
        setSaving(false);
      }
    }
    router.push("/consent");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F8] px-4 py-10">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#DCE6E3] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <MediVoiceLogo theme="light" />
          <span className="rounded-full bg-[#EAF4F2] px-3 py-1 text-[11.5px] font-semibold text-[#004F52]">
            Step 2 of 3 &bull; Health Context
          </span>
        </div>

        <h1 className="mt-6 font-heading text-[26px] leading-[34px] font-bold text-[#102C3A]">
          Set your baseline context
        </h1>
        <p className="mt-2 text-[14.5px] leading-[22px] text-[#53636C]">
          Optional details help MediVoice AI tailor follow-up questions and
          visit summaries.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
              Primary Health Focus
            </label>
            <input
              type="text"
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className="w-full rounded-lg border border-[#DCE6E3] px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
              Known Allergies or Sensitivities
            </label>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              className="w-full rounded-lg border border-[#DCE6E3] px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
              Voice Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
            >
              {VOICE_LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Link
            href="/welcome"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] px-4 py-2.5 text-[14px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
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
