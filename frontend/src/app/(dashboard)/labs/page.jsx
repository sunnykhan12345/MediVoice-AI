"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FlaskConical, Mic, Upload } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const BIOMARKERS = [
  {
    id: "vit-d",
    name: "Vitamin D, 25-Hydroxy",
    status: "Flagged",
    badge: "Mildly Low",
    value: "24 ng/mL",
    range: "30–100 ng/mL",
    guide:
      "Slightly below optimal range, which is common in late autumn and winter. Your daily Vitamin D3 (1000 IU) log is already tracked for Dr. Rostova to review.",
  },
  {
    id: "a1c",
    name: "Hemoglobin A1c",
    status: "In Range",
    badge: "In Range",
    value: "5.2%",
    range: "4.0–5.6%",
    guide:
      "Reflects steady 3-month average blood sugar well within the normal reference range.",
  },
  {
    id: "ldl",
    name: "LDL Cholesterol",
    status: "In Range",
    badge: "In Range",
    value: "94 mg/dL",
    range: "< 100 mg/dL",
    guide: "Optimal LDL cholesterol level with no immediate dietary flags.",
  },
  {
    id: "tsh",
    name: "TSH (Thyroid)",
    status: "In Range",
    badge: "In Range",
    value: "1.8 mIU/L",
    range: "0.4–4.0 mIU/L",
    guide: "Balanced thyroid-stimulating hormone level in mid-normal range.",
  },
];

export default function LabResultsPage() {
  const [filter, setFilter] = useState("All Markers");
  const [selectedId, setSelectedId] = useState(BIOMARKERS[0].id);
  const [uploadedName, setUploadedName] = useState("");
  const fileRef = useRef(null);

  const filtered = useMemo(() => {
    return BIOMARKERS.filter((b) =>
      filter === "All Markers" ? true : b.status === filter
    );
  }, [filter]);

  const activeMarker =
    filtered.find((b) => b.id === selectedId) || filtered[0] || BIOMARKERS[0];

  return (
    <AppShell
      title="Lab Results"
      subtitle="Quest Diagnostics • Nov 18, 2026"
      primaryAction={
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Upload className="h-4 w-4" />
          <span>Upload Lab PDF</span>
        </button>
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setUploadedName(f.name);
        }}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Markers", "In Range", "Flagged"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} biomarkers`}
            />
            {uploadedName ? (
              <p className="mt-3 text-[12.5px] font-medium text-[#167C80]">
                Uploaded: {uploadedName}
              </p>
            ) : null}
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((item) => {
              const selected = activeMarker.id === item.id;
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
                      <FlaskConical className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {item.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        Reference: {item.range}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-heading text-[15px] font-bold text-[#102C3A] tabular-nums">
                      {item.value}
                    </span>
                    <StatusBadge
                      tone={item.status === "Flagged" ? "amber" : "mint"}
                    >
                      {item.badge}
                    </StatusBadge>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Biomarker explanation
              </h2>
              <StatusBadge
                tone={activeMarker.status === "Flagged" ? "amber" : "mint"}
              >
                {activeMarker.badge}
              </StatusBadge>
            </div>
            <p className="mb-4 text-[13.5px] font-semibold text-[#167C80]">
              {activeMarker.name}
            </p>

            <KeyValueList
              items={[
                { label: "Your Result", value: activeMarker.value, accent: true },
                { label: "Reference Range", value: activeMarker.range },
              ]}
            />

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
              <SectionEyebrow>PLAIN-LANGUAGE GUIDE</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#102C3A]">
                {activeMarker.guide}
              </p>
            </div>

            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Ask Assistant About Result</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Informational Context"
            text="Lab ranges vary by laboratory and personal medical history. Discuss flagged results with your clinician."
          />
        </aside>
      </div>
    </AppShell>
  );
}
