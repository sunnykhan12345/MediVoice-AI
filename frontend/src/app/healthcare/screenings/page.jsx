"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Plus, UserCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_SCREENINGS = [
  {
    id: "physical",
    name: "Annual Wellness Physical",
    status: "Up to Date",
    cadence: "Every 12 months",
    nextDue: "Nov 2027",
    notes: "Completed Nov 18, 2026 with Dr. Elena Rostova; vitals & blood panel logged.",
  },
  {
    id: "dental",
    name: "Dental Exam & Cleaning",
    status: "Due Soon",
    cadence: "Every 6 months",
    nextDue: "Dec 2026",
    notes: "Routine 6-month cleaning window opens this month.",
  },
  {
    id: "eye",
    name: "Comprehensive Eye Exam",
    status: "Up to Date",
    cadence: "Every 12 months",
    nextDue: "Sep 2027",
    notes: "Vision prescription stable; retinal scan clear.",
  },
  {
    id: "skin",
    name: "Annual Skin Check",
    status: "Up to Date",
    cadence: "Every 12 months",
    nextDue: "Oct 2027",
    notes: "Last reviewed Oct 29, 2026 by Dr. Marcus Chen.",
  },
];

export default function PreventiveScreeningsPage() {
  const [screenings, setScreenings] = useState(INITIAL_SCREENINGS);
  const [filter, setFilter] = useState("All Screenings");
  const [selectedId, setSelectedId] = useState(INITIAL_SCREENINGS[0].id);

  const filtered = useMemo(() => {
    return screenings.filter((s) =>
      filter === "All Screenings" ? true : s.status === filter
    );
  }, [screenings, filter]);

  const active =
    filtered.find((s) => s.id === selectedId) || filtered[0] || screenings[0];

  const handleAdd = () => {
    const id = `scr-${Date.now()}`;
    setScreenings((prev) => [
      ...prev,
      {
        id,
        name: "Preventive Follow-Up Check",
        status: "Due Soon",
        cadence: "Every 12 months",
        nextDue: "Jan 2027",
        notes: "Added to your preventive care calendar.",
      },
    ]);
    setSelectedId(id);
    setFilter("All Screenings");
  };

  return (
    <AppShell
      title="Preventive Screenings"
      subtitle="Annual checkups, dental & vision"
      primaryAction={
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Screening</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Screenings", "Up to Date", "Due Soon"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} screenings`}
            />
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((item) => {
              const selected = active.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-5 text-left transition-colors ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                      <UserCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {item.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        {item.cadence} &bull; Next Due: {item.nextDue}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    tone={item.status === "Due Soon" ? "amber" : "mint"}
                  >
                    {item.status}
                  </StatusBadge>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Screening details
            </h2>
            <p className="mt-0.5 text-[13px] font-semibold text-[#167C80]">
              {active.name}
            </p>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Cadence", value: active.cadence },
                  { label: "Next Due", value: active.nextDue, accent: true },
                  { label: "Status", value: active.status },
                ]}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <SectionEyebrow>CARE NOTES</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#53636C]">
                {active.notes}
              </p>
            </div>

            <Link
              href="/healthcare/appointments"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Calendar className="h-4 w-4" />
              <span>Schedule Checkup</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Preventive Coverage"
            text="Most annual preventive screenings are covered at 100% in-network under your BlueShield PPO plan."
            actionHref="/healthcare/insurance"
            actionLabel="View Insurance & Claims"
          />
        </aside>
      </div>
    </AppShell>
  );
}
