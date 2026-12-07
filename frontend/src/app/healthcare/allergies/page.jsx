"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Shield, ShieldAlert } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_TRIGGERS = [
  {
    id: "penicillin",
    name: "Penicillin (Beta-Lactams)",
    category: "Medication",
    severity: "Moderate",
    reaction: "Hives & mild rash",
    notes:
      "Flagged in Emergency Medical ID and Pre-Visit Intake. Confirm alternative antibiotics with prescribing clinicians.",
  },
  {
    id: "latex",
    name: "Natural Rubber Latex",
    category: "Environmental",
    severity: "Mild",
    reaction: "Localized contact irritation",
    notes: "Request non-latex gloves for dental and outpatient clinic exams.",
  },
  {
    id: "pollen",
    name: "Tree Pollen (Spring)",
    category: "Environmental",
    severity: "Seasonal",
    reaction: "Morning sneezing & dry throat",
    notes:
      "Keep windows closed during peak morning pollen counts; Cetirizine 10 mg PRN.",
  },
];

export default function AllergiesPage() {
  const [triggers, setTriggers] = useState(INITIAL_TRIGGERS);
  const [filter, setFilter] = useState("All Triggers");
  const [selectedId, setSelectedId] = useState(INITIAL_TRIGGERS[0].id);

  const filtered = useMemo(() => {
    return triggers.filter((t) =>
      filter === "All Triggers" ? true : t.category === filter
    );
  }, [triggers, filter]);

  const active =
    filtered.find((t) => t.id === selectedId) || filtered[0] || triggers[0];

  const handleAdd = () => {
    const id = `alg-${Date.now()}`;
    setTriggers((prev) => [
      ...prev,
      {
        id,
        name: "Fragrance Sensitivity (Added)",
        category: "Environmental",
        severity: "Mild",
        reaction: "Dry skin patch",
        notes: "Prefer fragrance-free cleansers and detergents.",
      },
    ]);
    setSelectedId(id);
    setFilter("All Triggers");
  };

  return (
    <AppShell
      title="Allergies"
      subtitle="Medication & environmental triggers"
      primaryAction={
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Allergy</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Triggers", "Medication", "Environmental"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} triggers`}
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
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFEEDD] text-[#462A00]">
                      <ShieldAlert className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {item.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        {item.category} &bull; {item.reaction}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    tone={item.severity === "Moderate" ? "amber" : "mint"}
                  >
                    {item.severity}
                  </StatusBadge>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Trigger details
            </h2>
            <p className="mt-0.5 text-[13px] font-semibold text-[#167C80]">
              {active.name}
            </p>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Severity", value: active.severity, accent: true },
                  { label: "Reaction", value: active.reaction },
                  { label: "Category", value: active.category },
                ]}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <SectionEyebrow>CARE &amp; AVOIDANCE NOTES</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#53636C]">
                {active.notes}
              </p>
            </div>

            <Link
              href="/healthcare/emergency-id"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Shield className="h-4 w-4" />
              <span>View in Medical ID</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Clinician Sync"
            text="Medication and latex flags automatically populate your Pre-Visit Intake and Emergency Profile."
          />
        </aside>
      </div>
    </AppShell>
  );
}
