"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import MediVoiceLogo from "@/components/layout/MediVoiceLogo";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";

export default function ConsentOnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, saveOnboarding } = useAuth();
  const { refreshProfiles } = useProfiles();
  const [acknowledged, setAcknowledged] = useState(true);
  const [saveHistory, setSaveHistory] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleFinish = async () => {
    if (!acknowledged) return;
    if (isAuthenticated) {
      setSaving(true);
      try {
        await saveOnboarding({
          consentAccepted: true,
          saveSessionHistory: saveHistory,
        });
        await refreshProfiles();
      } catch {
        // Proceed cleanly
      } finally {
        setSaving(false);
      }
    }
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F8] px-4 py-10">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#DCE6E3] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <MediVoiceLogo theme="light" />
          <span className="rounded-full bg-[#EAF4F2] px-3 py-1 text-[11.5px] font-semibold text-[#004F52]">
            Step 3 of 3 &bull; Privacy &amp; Safety
          </span>
        </div>

        <h1 className="mt-6 font-heading text-[26px] leading-[34px] font-bold text-[#102C3A]">
          Responsible AI &amp; privacy consent
        </h1>
        <p className="mt-2 text-[14.5px] leading-[22px] text-[#53636C]">
          Confirm how MediVoice AI supports your conversations and protects your
          health records.
        </p>

        <div className="mt-5 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#167C80]" />
            <p className="text-[13px] leading-[20px] text-[#004F52]">
              MediVoice AI provides informational support only and does not
              diagnose medical conditions, prescribe treatments, or replace a
              qualified clinician. For emergencies, call 911 immediately.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] p-4 hover:bg-[#F7F9F8]">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#167C80]"
            />
            <span className="text-[13.5px] leading-[20px] text-[#102C3A]">
              I understand MediVoice AI offers informational guidance only and
              not medical diagnosis.
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] p-4 hover:bg-[#F7F9F8]">
            <input
              type="checkbox"
              checked={saveHistory}
              onChange={(e) => setSaveHistory(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#167C80]"
            />
            <span className="text-[13.5px] leading-[20px] text-[#102C3A]">
              Save my encrypted session summaries and photos in my private
              Health Timeline (editable anytime in Settings &amp; Privacy).
            </span>
          </label>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Link
            href="/health-information"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] px-4 py-2.5 text-[14px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>
          <button
            type="button"
            disabled={!acknowledged || saving}
            onClick={handleFinish}
            className={`inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-[14px] font-semibold text-white ${
              acknowledged
                ? "bg-[#167C80] hover:bg-[#004F52]"
                : "pointer-events-none bg-[#DCE6E3] text-[#53636C]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{saving ? "Entering..." : "Enter Member Workspace"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
