"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Mic, Plus, ShieldCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  FilterPills,
  KeyValueList,
  ProgressBar,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const CLAIMS = [
  {
    id: "CLM-89241",
    title: "Pacific Family Clinic — Primary Care Visit",
    date: "Nov 18, 2026",
    status: "Processed",
    billed: "$210.00",
    paid: "$185.00",
    owe: "$25.00",
    eob: "Covered under in-network preventive & primary office visit benefits. Your $25.00 copay applies.",
  },
  {
    id: "CLM-88912",
    title: "Quest Diagnostics — Annual Wellness Panel",
    date: "Nov 18, 2026",
    status: "Processed",
    billed: "$340.00",
    paid: "$340.00",
    owe: "$0.00",
    eob: "Preventive blood panel covered at 100% in-network with zero member responsibility.",
  },
  {
    id: "CLM-89405",
    title: "Bay Area Skin Center — Telehealth Consult",
    date: "Dec 1, 2026",
    status: "In Review",
    billed: "$165.00",
    paid: "Pending",
    owe: "$35.00 est.",
    eob: "Claim received Dec 2 and currently undergoing standard specialist copay verification.",
  },
];

export default function InsuranceClaimsPage() {
  const [filter, setFilter] = useState("All Claims");
  const [selectedId, setSelectedId] = useState(CLAIMS[0].id);

  const filtered = useMemo(() => {
    return CLAIMS.filter((c) =>
      filter === "All Claims" ? true : c.status === filter
    );
  }, [filter]);

  const activeClaim =
    filtered.find((c) => c.id === selectedId) || filtered[0] || CLAIMS[0];

  return (
    <AppShell
      title="Insurance & Claims"
      subtitle="Coverage summary & recent claims"
      primaryAction={
        <Link
          href="/help-support"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Submit Claim</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <SectionEyebrow>COVERAGE OVERVIEW</SectionEyebrow>
                <h2 className="mt-1 font-heading text-[20px] font-bold text-[#102C3A]">
                  BlueShield PPO
                </h2>
              </div>
              <StatusBadge>
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </StatusBadge>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                  COPAYS (PCP / SPEC)
                </div>
                <div className="mt-1 font-heading text-[18px] font-bold text-[#102C3A] tabular-nums">
                  $25 / $35
                </div>
              </div>
              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                  <span>ANNUAL DEDUCTIBLE</span>
                  <span>43% met</span>
                </div>
                <ProgressBar percent={43} />
                <div className="mt-1.5 text-[12.5px] font-semibold text-[#102C3A] tabular-nums">
                  $640 / $1,500
                </div>
              </div>
              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                  <span>OUT-OF-POCKET MAX</span>
                  <span>22% met</span>
                </div>
                <ProgressBar percent={22} />
                <div className="mt-1.5 text-[12.5px] font-semibold text-[#102C3A] tabular-nums">
                  $1,120 / $5,000
                </div>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <FilterPills
              options={["All Claims", "Processed", "In Review"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} claims`}
            />

            <div className="space-y-3">
              {filtered.map((claim) => {
                const selected = activeClaim.id === claim.id;
                return (
                  <button
                    key={claim.id}
                    type="button"
                    onClick={() => setSelectedId(claim.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[#167C80] bg-[#EAF4F2]/40"
                        : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                    }`}
                  >
                    <div>
                      <div className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {claim.title}
                      </div>
                      <div className="mt-0.5 text-[12.5px] text-[#53636C]">
                        Claim #{claim.id} &bull; {claim.date}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[13.5px] font-bold text-[#102C3A] tabular-nums">
                        {claim.owe}
                      </span>
                      <StatusBadge
                        tone={claim.status === "Processed" ? "mint" : "amber"}
                      >
                        {claim.status}
                      </StatusBadge>
                    </div>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Claim details
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#53636C]">
              Claim #{activeClaim.id}
            </p>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Billed", value: activeClaim.billed },
                  { label: "Plan Paid", value: activeClaim.paid },
                  { label: "You Owe", value: activeClaim.owe, accent: true },
                ]}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
              <SectionEyebrow>PLAIN-LANGUAGE EOB</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#102C3A]">
                {activeClaim.eob}
              </p>
            </div>

            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Ask Assistant About Claim</span>
            </Link>
          </SurfaceCard>

          <SurfaceCard className="bg-[#102C3A] text-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-white/75">
                Digital Member ID
              </span>
              <CreditCard className="h-4 w-4 text-[#EAF4F2]" />
            </div>
            <div className="mt-2 font-heading text-[18px] font-bold">
              BlueShield PPO
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
              <div>
                <div className="text-white/70">Member ID</div>
                <div className="font-semibold tabular-nums">BSP-84920-MP</div>
              </div>
              <div>
                <div className="text-white/70">Group #</div>
                <div className="font-semibold tabular-nums">44190</div>
              </div>
            </div>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
