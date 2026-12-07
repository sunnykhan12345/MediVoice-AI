"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, Check, Copy, Link2, Plus } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const SYMPTOM_ENTRIES = [
  {
    title: "Forearm Dry Skin",
    meta: "Dec 5 • Visual + Voice",
    detail: "Mild localized dryness on forearm after showering; no spreading.",
  },
  {
    title: "Throat Tickle Log",
    meta: "Dec 2 • Voice session",
    detail: "Scratchiness in morning, eases with warm water; no fever.",
  },
  {
    title: "Morning Cough Check",
    meta: "Nov 28 • Voice + 3D",
    detail: "Brief dry morning cough linked to dry bedroom air.",
  },
];

const INITIAL_QUESTIONS = [
  {
    id: 1,
    text: "Could dry indoor winter air explain both the morning cough and mild forearm dryness?",
    checked: true,
  },
  {
    id: 2,
    text: "Which fragrance-free moisturizer or barrier cream do you recommend?",
    checked: true,
  },
];

export default function VisitSummaryPage() {
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [newQuestion, setNewQuestion] = useState("");
  const [copied, setCopied] = useState(false);

  const toggleQuestion = (id) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, checked: !q.checked } : q))
    );
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;
    setQuestions((prev) => [
      ...prev,
      { id: Date.now(), text: trimmed, checked: true },
    ]);
    setNewQuestion("");
  };

  const handleCopyBrief = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <AppShell
      title="Visit Summary"
      subtitle="Pre-appointment brief • Last 7 days"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Health Timeline</span>
            </Link>
            <span className="text-[12.5px] font-medium text-[#53636C]">
              Prepared Dec 5, 2026
            </span>
          </div>

          <SurfaceCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Symptom Log
              </h2>
              <StatusBadge>3 Entries</StatusBadge>
            </div>
            <div className="divide-y divide-[#DCE6E3]">
              {SYMPTOM_ENTRIES.map((entry) => (
                <div key={entry.title} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                      {entry.title}
                    </span>
                    <span className="text-[12px] font-medium text-[#53636C]">
                      {entry.meta}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#53636C]">
                    {entry.detail}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
              Questions to Ask
            </h2>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Check off priorities for your upcoming appointment with Dr. Elena
              Rostova.
            </p>

            <div className="mt-4 space-y-2.5">
              {questions.map((q) => (
                <label
                  key={q.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5 hover:border-[#167C80]"
                >
                  <input
                    type="checkbox"
                    checked={q.checked}
                    onChange={() => toggleQuestion(q.id)}
                    className="mt-1 h-4 w-4 accent-[#167C80]"
                  />
                  <span className="text-[13.5px] leading-[20px] text-[#102C3A]">
                    {q.text}
                  </span>
                </label>
              ))}
            </div>

            <form
              onSubmit={handleAddQuestion}
              className="mt-4 flex flex-wrap gap-2.5"
            >
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Add a question for your doctor"
                className="min-w-[220px] flex-1 rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Question</span>
              </button>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Attached Photo
              </h2>
              <span className="text-[12px] text-[#53636C]">Dec 5, 2026</span>
            </div>
            <div className="mb-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                <Camera className="h-5 w-5 text-[#D69A48]" />
                <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                  forearm_check.jpg
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Visit Brief Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Visit Brief</span>
                </>
              )}
            </button>

            <Link
              href="/assistant/share-link"
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
            >
              <Link2 className="h-4 w-4" />
              <span>Create Shareable Visit Link</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Visit Context Only"
            text="This summary organizes your personal symptom notes for clinician review and is not a formal medical diagnosis."
          />
        </aside>
      </div>
    </AppShell>
  );
}
