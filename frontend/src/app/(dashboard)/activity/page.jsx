"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, Mic, Plus, Watch } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  FilterPills,
  MetricTile,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_SESSIONS = [
  {
    name: "Morning Brisk Walk",
    category: "Cardio",
    meta: "Today • 24 min • 2,650 steps",
  },
  {
    name: "Evening Mobility & Stretch",
    category: "Mobility",
    meta: "Yesterday • 14 min • Low impact",
  },
  {
    name: "Vinyasa Yoga Flow",
    category: "Mobility",
    meta: "Dec 3 • 35 min • Recovery focus",
  },
];

export default function ActivityMovementPage() {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [filter, setFilter] = useState("All Sessions");

  const filtered = useMemo(() => {
    return sessions.filter((s) =>
      filter === "All Sessions" ? true : s.category === filter
    );
  }, [sessions, filter]);

  const handleLog = () => {
    setSessions((prev) => [
      {
        name: "Afternoon Walk",
        category: "Cardio",
        meta: "Logged just now • 15 min",
      },
      ...prev,
    ]);
  };

  return (
    <AppShell
      title="Activity & Movement"
      subtitle="Daily steps, active minutes & workouts"
      primaryAction={
        <button
          type="button"
          onClick={handleLog}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Log Activity</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile
              label="DAILY STEPS"
              value="7,420 / 8,000"
              subtext="93% of goal"
              accent
            />
            <MetricTile label="ACTIVE MINUTES" value="38 min" />
            <MetricTile label="WEEKLY GOAL" value="4 of 5 days" />
          </div>

          <SurfaceCard className="space-y-4">
            <FilterPills
              options={["All Sessions", "Cardio", "Mobility"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} sessions`}
            />

            <div className="space-y-3">
              {filtered.map((s, idx) => (
                <div
                  key={`${s.name}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#167C80] border border-[#DCE6E3]">
                      <Activity className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {s.name}
                      </div>
                      <div className="text-[12.5px] text-[#53636C]">
                        {s.meta}
                      </div>
                    </div>
                  </div>
                  <StatusBadge>{s.category}</StatusBadge>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Weekly Target
            </h2>
            <div className="mt-2 font-heading text-[22px] font-bold text-[#167C80] tabular-nums">
              118 / 150 min
            </div>
            <div className="mt-2.5">
              <ProgressBar percent={79} />
            </div>
            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Ask Assistant for Ideas</span>
            </Link>
          </SurfaceCard>

          <SurfaceCard className="bg-[#EAF4F2]">
            <div className="flex items-center gap-2">
              <Watch className="h-4 w-4 text-[#167C80]" />
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                Apple Watch Sync
              </h2>
            </div>
            <p className="mt-1.5 text-[13px] text-[#004F52]">
              Outdoor walks and mobility workouts sync automatically every 15
              minutes.
            </p>
            <Link
              href="/devices"
              className="mt-3 inline-block text-[13px] font-semibold text-[#004F52] underline"
            >
              Manage Connected Devices &rarr;
            </Link>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
