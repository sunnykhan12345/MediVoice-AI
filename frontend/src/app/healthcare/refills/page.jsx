"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Pill, RefreshCw } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_RX = [
  {
    id: "rx-482910",
    name: "Lisinopril 10 mg",
    status: "Ready for Pickup",
    prescriber: "Dr. Elena Rostova",
    rxNumber: "Rx #482910",
    refillsLeft: "2 left",
    pharmacy: "Walgreens #4102",
    notes:
      "30-day supply filled and waiting at the pharmacy pickup counter until Dec 12.",
  },
  {
    id: "rx-482915",
    name: "Atorvastatin 20 mg",
    status: "Refill Due",
    prescriber: "Dr. Elena Rostova",
    rxNumber: "Rx #482915",
    refillsLeft: "1 left",
    pharmacy: "Walgreens #4102",
    notes:
      "3 days remaining in current supply. Request refill now for same-day pickup.",
  },
  {
    id: "rx-482930",
    name: "Cetirizine 10 mg",
    status: "Active",
    prescriber: "Dr. Marcus Chen",
    rxNumber: "Rx #482930",
    refillsLeft: "4 left",
    pharmacy: "Walgreens #4102",
    notes: "Take once daily as needed for seasonal sensitivity.",
  },
];

export default function PrescriptionRefillsPage() {
  const [rxList, setRxList] = useState(INITIAL_RX);
  const [filter, setFilter] = useState("All Refills");
  const [selectedId, setSelectedId] = useState(INITIAL_RX[0].id);
  const [requestedIds, setRequestedIds] = useState({});

  const filtered = useMemo(() => {
    return rxList.filter((r) =>
      filter === "All Refills" ? true : r.status === filter
    );
  }, [rxList, filter]);

  const activeRx =
    filtered.find((r) => r.id === selectedId) || filtered[0] || rxList[0];

  const handleRequestRefill = (id) => {
    setRequestedIds((prev) => ({ ...prev, [id]: true }));
    setRxList((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: "Ready for Pickup" } : r
      )
    );
  };

  return (
    <AppShell
      title="Prescription Refills"
      subtitle="Pickup status & preferred pharmacy"
      primaryAction={
        <button
          type="button"
          onClick={() => handleRequestRefill(activeRx.id)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Request Refill</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Refills", "Ready for Pickup", "Refill Due"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} prescriptions`}
            />
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((rx) => {
              const selected = activeRx.id === rx.id;
              return (
                <button
                  key={rx.id}
                  type="button"
                  onClick={() => setSelectedId(rx.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-5 text-left transition-colors ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                      <Pill className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {rx.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        {rx.prescriber} &bull; {rx.pharmacy}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    tone={rx.status === "Refill Due" ? "amber" : "mint"}
                  >
                    {rx.status}
                  </StatusBadge>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Prescription details
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#53636C]">
              {activeRx.prescriber} &bull; {activeRx.rxNumber}
            </p>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Status", value: activeRx.status, accent: true },
                  { label: "Refills Remaining", value: activeRx.refillsLeft },
                  { label: "Pharmacy", value: activeRx.pharmacy },
                ]}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <SectionEyebrow>PICKUP &amp; SUPPLY NOTES</SectionEyebrow>
              <p className="mt-1 text-[13px] leading-[19px] text-[#53636C]">
                {activeRx.notes}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => handleRequestRefill(activeRx.id)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                {requestedIds[activeRx.id] ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Refill Sent to {activeRx.pharmacy}</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    <span>Request Refill Now</span>
                  </>
                )}
              </button>
              <Link
                href="/healthcare/medications"
                className="flex w-full items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                View Medication Tracker
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Auto-Refill Reminders"
            text="Stay ahead of supply gaps with pharmacy pickup notifications in Care Alerts."
            actionHref="/notifications"
            actionLabel="Manage Care Alerts"
          />
        </aside>
      </div>
    </AppShell>
  );
}
