"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Plus, Syringe } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_VACCINES = [
  {
    id: "flu",
    name: "Influenza 2026–2027",
    status: "Up to Date",
    date: "Oct 14, 2026",
    lot: "Lot #FL-8492A",
    nextDue: "Oct 2027",
    notes: "Standard quadrivalent seasonal shot administered at Walgreens #4102.",
  },
  {
    id: "covid",
    name: "COVID-19 Booster",
    status: "Up to Date",
    date: "Oct 14, 2026",
    lot: "Lot #CV-2910M",
    nextDue: "Fall 2027",
    notes: "Updated 2026–2027 seasonal formulation documented without adverse reaction.",
  },
  {
    id: "tdap",
    name: "Tdap Booster",
    status: "Up to Date",
    date: "May 22, 2022",
    lot: "Lot #TD-1104C",
    nextDue: "May 2032",
    notes: "Routine 10-year tetanus, diphtheria, and pertussis booster.",
  },
  {
    id: "hepb",
    name: "Hepatitis B Titer Check",
    status: "Due Soon",
    date: "Scheduled Dec 2026",
    lot: "Pending clinic draw",
    nextDue: "Dec 2026",
    notes: "Recommended immunity check before upcoming travel window.",
  },
];

export default function VaccinationsPage() {
  const [records, setRecords] = useState(INITIAL_VACCINES);
  const [filter, setFilter] = useState("All Records");
  const [selectedId, setSelectedId] = useState(INITIAL_VACCINES[0].id);

  const filtered = useMemo(() => {
    return records.filter((r) =>
      filter === "All Records" ? true : r.status === filter
    );
  }, [records, filter]);

  const active =
    filtered.find((r) => r.id === selectedId) || filtered[0] || records[0];

  const handleLog = () => {
    const id = `vac-${Date.now()}`;
    setRecords((prev) => [
      {
        id,
        name: "Routine Booster Log",
        status: "Up to Date",
        date: "Dec 5, 2026",
        lot: "Lot #MV-2026",
        nextDue: "Dec 2027",
        notes: "Newly logged immunization entry ready for visit summary.",
      },
      ...prev,
    ]);
    setSelectedId(id);
    setFilter("All Records");
  };

  return (
    <AppShell
      title="Vaccinations"
      subtitle="Immunization history & boosters"
      primaryAction={
        <button
          type="button"
          onClick={handleLog}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Log Vaccine</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Records", "Up to Date", "Due Soon"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} records`}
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
                      <Syringe className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {item.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        {item.date} &bull; {item.lot}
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
              Immunization details
            </h2>
            <p className="mt-0.5 text-[13px] font-semibold text-[#167C80]">
              {active.name}
            </p>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Lot Number", value: active.lot },
                  { label: "Administered", value: active.date },
                  { label: "Next Due", value: active.nextDue, accent: true },
                ]}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <SectionEyebrow>CLINICAL NOTES</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#53636C]">
                {active.notes}
              </p>
            </div>

            <Link
              href="/healthcare/appointments"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Calendar className="h-4 w-4" />
              <span>Schedule Booster Visit</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Travel Readiness"
            text="Keep booster dates updated before international trips or seasonal checkups."
          />
        </aside>
      </div>
    </AppShell>
  );
}
