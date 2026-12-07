"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartPulse, Mic, Play, Plus, Square } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  MetricTile,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_REFLECTIONS = [
  {
    when: "This Morning",
    mood: "Calm",
    note: "5-minute breathing pause before starting work.",
  },
  {
    when: "Yesterday",
    mood: "Focused",
    note: "Evening walk helped unwind after clinic check-in.",
  },
];

export default function MindfulnessStressPage() {
  const [breathingActive, setBreathingActive] = useState(false);
  const [reflections, setReflections] = useState(INITIAL_REFLECTIONS);

  const handleLogMood = () => {
    setReflections((prev) => [
      {
        when: "Just Now",
        mood: "Steady",
        note: "Quick afternoon calm check-in.",
      },
      ...prev,
    ]);
  };

  return (
    <AppShell
      title="Mindfulness & Stress"
      subtitle="Guided breathing, check-ins & calm"
      primaryAction={
        <button
          type="button"
          onClick={handleLogMood}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Log Mood</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile label="TODAY'S CHECK-IN" value="Calm" accent />
            <MetricTile label="MINDFUL MINUTES" value="42 min" />
            <MetricTile label="RESTING HRV" value="54 ms" />
          </div>

          <SurfaceCard className="bg-[#EAF4F2]/60">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <StatusBadge>Guided Exercise</StatusBadge>
                <h2 className="mt-2 font-heading text-[20px] font-bold text-[#102C3A]">
                  Box Breathing (4&ndash;4&ndash;4&ndash;4)
                </h2>
                <p className="mt-1 text-[13.5px] text-[#53636C]">
                  Inhale 4s &bull; Hold 4s &bull; Exhale 4s &bull; Rest 4s
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBreathingActive((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                {breathingActive ? (
                  <>
                    <Square className="h-4 w-4" />
                    <span>Pause Guide</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Start 2-Min Guide</span>
                  </>
                )}
              </button>
            </div>
            {breathingActive ? (
              <div className="mt-4 rounded-xl border border-[#167C80]/30 bg-white p-4 text-center text-[14px] font-semibold text-[#004F52]">
                Guide active: Breathe in gently for 4 seconds...
              </div>
            ) : null}
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[18px] font-semibold text-[#102C3A]">
              Mood Reflection Log
            </h2>
            <div className="space-y-3">
              {reflections.map((r, i) => (
                <div
                  key={`${r.when}-${i}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-start gap-3">
                    <HeartPulse className="mt-0.5 h-4 w-4 text-[#167C80]" />
                    <div>
                      <div className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {r.when} &bull; {r.mood}
                      </div>
                      <p className="mt-0.5 text-[13px] text-[#53636C]">
                        {r.note}
                      </p>
                    </div>
                  </div>
                  <StatusBadge>{r.mood}</StatusBadge>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Voice Reflection
            </h2>
            <p className="mt-1.5 text-[13px] leading-[19px] text-[#53636C]">
              Talk through how you&apos;re feeling today and let MediVoice keep
              your reflection private in your timeline.
            </p>
            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Start Voice Reflection</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Support Resources"
            text="If stress or overwhelm feels unmanageable, confidential support is always available."
            actionHref="/help-support"
            actionLabel="Open Help & Support"
          />
        </aside>
      </div>
    </AppShell>
  );
}
