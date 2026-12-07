"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  KeyValueList,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

export default function PreVisitIntakePage() {
  const [reason, setReason] = useState(
    "Follow-up on 3-day morning dry cough and mild localized forearm dryness after showering."
  );
  const [symptoms, setSymptoms] = useState({
    dryCough: true,
    skinDryness: true,
    fever: false,
    shortnessOfBreath: false,
  });
  const [medsConfirmed, setMedsConfirmed] = useState({
    vitaminD: true,
    cetirizine: true,
    penicillinAllergy: true,
  });
  const [attachRecent, setAttachRecent] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  return (
    <AppShell
      title="Pre-Visit Intake"
      subtitle="Dr. Elena Rostova • Dec 8, 2026 at 10:00 AM"
      primaryAction={
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
        >
          <Save className="h-4 w-4 text-[#167C80]" />
          <span>Save Draft</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge>{submitted ? "Submitted" : "In Progress"}</StatusBadge>
                <span className="text-[13px] font-semibold text-[#102C3A]">
                  3 of 4 sections completed
                </span>
              </div>
              <span className="text-[12.5px] text-[#53636C]">
                Due before Dec 8, 2026
              </span>
            </div>
            <ProgressBar percent={submitted ? 100 : 75} />
          </SurfaceCard>

          <SurfaceCard className="space-y-5">
            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                1. Visit Reason &amp; Questions
              </h2>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                2. Recent Symptoms
              </h2>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  { key: "dryCough", label: "Morning dry cough" },
                  { key: "skinDryness", label: "Forearm dry skin patch" },
                  { key: "fever", label: "Fever or chills" },
                  { key: "shortnessOfBreath", label: "Shortness of breath" },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3"
                  >
                    <input
                      type="checkbox"
                      checked={symptoms[item.key]}
                      onChange={() =>
                        setSymptoms((p) => ({ ...p, [item.key]: !p[item.key] }))
                      }
                      className="h-4 w-4 accent-[#167C80]"
                    />
                    <span className="text-[13.5px] text-[#102C3A]">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                3. Medications &amp; Allergies
              </h2>
              <div className="mt-2.5 space-y-2">
                {[
                  { key: "vitaminD", label: "Confirm Vitamin D3 (1000 IU)" },
                  { key: "cetirizine", label: "Confirm Cetirizine 10 mg PRN" },
                  {
                    key: "penicillinAllergy",
                    label: "Confirm Penicillin & Latex allergy flags",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3"
                  >
                    <input
                      type="checkbox"
                      checked={medsConfirmed[item.key]}
                      onChange={() =>
                        setMedsConfirmed((p) => ({
                          ...p,
                          [item.key]: !p[item.key],
                        }))
                      }
                      className="h-4 w-4 accent-[#167C80]"
                    />
                    <span className="text-[13.5px] text-[#102C3A]">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Pre-Visit Snapshot
            </h2>
            <KeyValueList
              items={[
                { label: "Latest BP", value: "118/76 mmHg" },
                { label: "Resting HR", value: "68 bpm", accent: true },
              ]}
            />

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              <input
                type="checkbox"
                checked={attachRecent}
                onChange={(e) => setAttachRecent(e.target.checked)}
                className="h-4 w-4 accent-[#167C80]"
              />
              <span className="text-[13px] font-medium text-[#102C3A]">
                Attach Recent Check-Ins
              </span>
            </label>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {submitted ? "Pre-Visit Intake Submitted" : "Submit Pre-Visit Intake"}
                </span>
              </button>
              <Link
                href="/healthcare/appointments"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Appointments</span>
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Faster Check-In"
            text="Once submitted, your intake flows straight into your clinician's visit room."
            actionHref="/healthcare/telehealth"
            actionLabel="Open Telehealth Visit Room"
          />
        </aside>
      </div>
    </AppShell>
  );
}
