"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, Receipt } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const PLANS = [
  {
    id: "core",
    name: "Core",
    price: "$9/mo",
    summary: "Text check-ins, Health Timeline, and Knowledge Library access.",
  },
  {
    id: "multimodal",
    name: "Multimodal",
    price: "$19/mo",
    summary: "Real-time Voice AI, Visual Check photo analysis & Visit Summaries.",
  },
  {
    id: "family",
    name: "Family",
    price: "$34/mo",
    summary: "Separate histories and multimodal access for up to 5 household profiles.",
  },
];

const INVOICES = [
  { date: "Dec 5, 2026", amount: "$19.00", status: "Paid" },
  { date: "Nov 5, 2026", amount: "$19.00", status: "Paid" },
  { date: "Oct 5, 2026", amount: "$19.00", status: "Paid" },
];

export default function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState("multimodal");
  const [cardUpdated, setCardUpdated] = useState(false);

  return (
    <AppShell
      title="Plan & Billing"
      subtitle="Membership, payment method & invoices"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Link
            href="/settings/privacy"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Profile &amp; Settings</span>
          </Link>

          <SurfaceCard>
            <SectionEyebrow>CURRENT MEMBERSHIP</SectionEyebrow>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="font-heading text-[24px] font-bold text-[#102C3A]">
                  Multimodal Plan
                </h2>
                <p className="text-[13px] text-[#53636C]">
                  Renews Jan 5, 2027
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-heading text-[24px] font-bold text-[#102C3A] tabular-nums">
                  $19 / mo
                </span>
                <StatusBadge>Active</StatusBadge>
              </div>
            </div>

            <ul className="mt-4 space-y-2 border-t border-[#DCE6E3] pt-4 text-[13.5px] text-[#102C3A]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#167C80]" />
                <span>Unlimited real-time Voice Assistant conversations</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#167C80]" />
                <span>Visual Check photo comparisons &amp; 3D airway context</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#167C80]" />
                <span>Encrypted Visit Summaries &amp; Shareable Visit Links</span>
              </li>
            </ul>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[18px] font-semibold text-[#102C3A]">
              Available Plans
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PLANS.map((plan) => {
                const active = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-[#167C80] bg-[#EAF4F2]/50"
                        : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {plan.name}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#167C80] tabular-nums">
                        {plan.price}
                      </span>
                    </div>
                    <p className="mt-2 text-[12.5px] leading-[18px] text-[#53636C]">
                      {plan.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Payment Method
            </h2>
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-[#167C80]" />
                <div>
                  <div className="text-[14px] font-semibold text-[#102C3A]">
                    Visa &bull;&bull;&bull;&bull; 4242
                  </div>
                  <div className="text-[12px] text-[#53636C]">
                    Expires 08/2028
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCardUpdated(true)}
                className="rounded-lg border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                Update
              </button>
            </div>
            {cardUpdated ? (
              <p className="mt-2 text-[12px] font-medium text-[#167C80]">
                Payment card verification link sent to maya.patel@gmail.com.
              </p>
            ) : null}
          </SurfaceCard>

          <SurfaceCard>
            <div className="mb-3 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#167C80]" />
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Billing History
              </h2>
            </div>
            <div className="divide-y divide-[#DCE6E3] text-[13.5px]">
              {INVOICES.map((inv) => (
                <div
                  key={inv.date}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-[#53636C]">{inv.date}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#102C3A] tabular-nums">
                      {inv.amount}
                    </span>
                    <StatusBadge>{inv.status}</StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
