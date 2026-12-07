"use client";

import { useState } from "react";
import Link from "next/link";
import { Moon, Plus, Watch } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  MetricTile,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const SLEEP_BARS = [
  { day: "Mon", hours: 7.2 },
  { day: "Tue", hours: 7.5 },
  { day: "Wed", hours: 6.9 },
  { day: "Thu", hours: 7.8 },
  { day: "Fri", hours: 7.4 },
  { day: "Sat", hours: 8.1 },
  { day: "Sun", hours: 7.6 },
];

const INITIAL_LOGS = [
  { date: "Last Night", duration: "7h 38m", status: "Restorative" },
  { date: "Dec 4", duration: "7h 24m", status: "Restorative" },
  { date: "Dec 3", duration: "8h 06m", status: "Restorative" },
];

export default function SleepRecoveryPage() {
  const [logs, setLogs] = useState(INITIAL_LOGS);

  const handleLogNote = () => {
    setLogs((prev) => [
      { date: "Note Added", duration: "Bedroom humidifier on", status: "Logged" },
      ...prev,
    ]);
  };

  return (
    <AppShell
      title="Sleep & Recovery"
      subtitle="Oura Ring sync, stages & bedtime"
      primaryAction={
        <button
          type="button"
          onClick={handleLogNote}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Log Sleep Note</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile label="LAST NIGHT" value="7h 38m" accent />
            <MetricTile label="DEEP & REM" value="3h 14m" />
            <MetricTile label="RESTING HRV" value="54 ms" />
          </div>

          <SurfaceCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                7-Day Sleep Duration
              </h2>
              <StatusBadge>Avg: 7h 31m</StatusBadge>
            </div>

            <div className="grid grid-cols-7 items-end gap-3 pt-4 h-44">
              {SLEEP_BARS.map((bar) => (
                <div
                  key={bar.day}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold text-[#53636C] tabular-nums">
                    {bar.hours}h
                  </span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-[#167C80]"
                    style={{ height: `${Math.round((bar.hours / 9) * 100)}%` }}
                  />
                  <span className="text-[12px] font-medium text-[#53636C]">
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Recent Sleep Logs
            </h2>
            <div className="divide-y divide-[#DCE6E3]">
              {logs.map((row, i) => (
                <div
                  key={`${row.date}-${i}`}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5">
                    <Moon className="h-4 w-4 text-[#167C80]" />
                    <span className="text-[14px] font-semibold text-[#102C3A]">
                      {row.date}
                    </span>
                    <span className="text-[13px] text-[#53636C] tabular-nums">
                      &bull; {row.duration}
                    </span>
                  </div>
                  <StatusBadge>{row.status}</StatusBadge>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Bedtime Target
              </h2>
              <StatusBadge>8h Goal</StatusBadge>
            </div>
            <div className="font-heading text-[18px] font-bold text-[#167C80] tabular-nums">
              11:00 PM &ndash; 7:00 AM
            </div>
            <ul className="mt-4 space-y-2 text-[13px] leading-[19px] text-[#53636C]">
              <li>&bull; Keep bedroom humidity around 45%</li>
              <li>&bull; Dim screens 30 minutes before bedtime</li>
              <li>&bull; Cool room temperature (65–68°F)</li>
            </ul>
          </SurfaceCard>

          <SurfaceCard className="bg-[#EAF4F2]">
            <div className="flex items-center gap-2">
              <Watch className="h-4 w-4 text-[#167C80]" />
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                Oura Ring Sync
              </h2>
            </div>
            <p className="mt-1.5 text-[13px] text-[#004F52]">
              Sleep stages and overnight HRV update automatically each morning.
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
