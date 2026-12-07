"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  MetricTile,
  ProgressBar,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const METRICS_BY_RANGE = {
  "7 Days": { sessions: "14", routine: "88%", photos: "5", air: 6, showers: 5, cold: 3 },
  "30 Days": { sessions: "38", routine: "91%", photos: "11", air: 14, showers: 11, cold: 7 },
  "90 Days": { sessions: "96", routine: "86%", photos: "24", air: 29, showers: 21, cold: 15 },
};

export default function WellnessInsightsPage() {
  const [range, setRange] = useState("7 Days");
  const m = METRICS_BY_RANGE[range];
  const maxMentions = Math.max(m.air, m.showers, m.cold, 1);

  const triggers = [
    { label: "Dry indoor air", mentions: m.air },
    { label: "Warm showers", mentions: m.showers },
    { label: "Cold morning air", mentions: m.cold },
  ];

  return (
    <AppShell
      title="Wellness Insights"
      subtitle="Patterns across voice, visual & care logs"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["7 Days", "30 Days", "90 Days"]}
              value={range}
              onChange={setRange}
              rightLabel="Updated today • Dec 5, 2026"
            />
          </SurfaceCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile label="LOGGED SESSIONS" value={m.sessions} />
            <MetricTile label="CARE ROUTINE" value={m.routine} accent />
            <MetricTile label="VISUAL PHOTOS" value={m.photos} />
          </div>

          <SurfaceCard>
            <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
              Observed Triggers
            </h2>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Factors most frequently mentioned across your voice check-ins.
            </p>

            <div className="mt-5 space-y-4">
              {triggers.map((t) => (
                <div key={t.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                    <span className="font-semibold text-[#102C3A]">
                      {t.label}
                    </span>
                    <span className="font-medium text-[#53636C] tabular-nums">
                      {t.mentions} mentions
                    </span>
                  </div>
                  <ProgressBar
                    percent={Math.round((t.mentions / maxMentions) * 100)}
                  />
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Share with Your Doctor
            </h2>
            <p className="mt-1.5 text-[13px] leading-[19px] text-[#53636C]">
              Include these trigger patterns and adherence metrics directly in
              your upcoming clinician brief.
            </p>
            <Link
              href="/assistant/summary"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <span>Open Visit Summary</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Pattern Context"
            text="Insight trends summarize your self-logged conversations and routines; they are informational only."
          />
        </aside>
      </div>
    </AppShell>
  );
}
