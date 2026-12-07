"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Eye, Link2, Plus, ShieldOff } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_LINKS = [
  {
    id: "rostova",
    title: "Dr. Elena Rostova — Primary Care",
    status: "Active",
    views: "2 views",
    url: "https://medivoice.app/v/8k2m-94pL",
    expires: "Expires Dec 11, 2026",
    records: [
      "7-Day Respiratory & Skin Summary",
      "forearm_check.jpg (Daylight)",
      "Active Medications & Allergies",
    ],
  },
  {
    id: "chen",
    title: "Dr. Marcus Chen — Dermatology",
    status: "Active",
    views: "1 view",
    url: "https://medivoice.app/v/3n7q-51xK",
    expires: "Expires Dec 15, 2026",
    records: ["Forearm Visual Check Timeline", "Skincare Q&A Notes"],
  },
  {
    id: "ucsf",
    title: "UCSF Lab Review — October Panel",
    status: "Expired",
    views: "3 views",
    url: "https://medivoice.app/v/9t4r-20mA",
    expires: "Expired Nov 1, 2026",
    records: ["Annual Wellness Blood Panel"],
  },
];

export default function ShareableVisitLinkPage() {
  const [links, setLinks] = useState(INITIAL_LINKS);
  const [filter, setFilter] = useState("All Links");
  const [selectedId, setSelectedId] = useState(INITIAL_LINKS[0].id);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return links.filter((l) =>
      filter === "All Links" ? true : l.status === filter
    );
  }, [links, filter]);

  const activeLink =
    filtered.find((l) => l.id === selectedId) || filtered[0] || links[0];

  const handleCreateNew = () => {
    const id = `link-${Date.now()}`;
    const created = {
      id,
      title: "New Clinician Share Link",
      status: "Active",
      views: "0 views",
      url: `https://medivoice.app/v/${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}`,
      expires: "Expires Dec 19, 2026",
      records: ["Latest Visit Summary", "Medication & Allergy Snapshot"],
    };
    setLinks((prev) => [created, ...prev]);
    setSelectedId(id);
    setFilter("All Links");
  };

  const handleRevoke = (id) => {
    setLinks((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, status: "Expired", expires: "Revoked today" } : l
      )
    );
  };

  return (
    <AppShell
      title="Shareable Visit Link"
      subtitle="Time-limited links for clinician visits"
      primaryAction={
        <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>New Share Link</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Links", "Active", "Expired"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} links`}
            />
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((item) => {
              const selected = activeLink?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-2xl border p-5 text-left transition-colors ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                        <Link2 className="h-4 w-4" />
                      </span>
                      <div>
                        <h2 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                          {item.title}
                        </h2>
                        <p className="text-[12.5px] text-[#53636C]">
                          {item.expires}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[12px] text-[#53636C]">
                        <Eye className="h-3.5 w-3.5" />
                        {item.views}
                      </span>
                      <StatusBadge
                        tone={item.status === "Active" ? "mint" : "neutral"}
                      >
                        {item.status}
                      </StatusBadge>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Visit link details
              </h2>
              <StatusBadge
                tone={activeLink.status === "Active" ? "mint" : "neutral"}
              >
                {activeLink.status}
              </StatusBadge>
            </div>

            <div className="mt-3 rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-2 text-[12.5px] font-medium text-[#102C3A] break-all">
              {activeLink.url.replace("https://", "")}
            </div>

            <div className="mt-4">
              <KeyValueList
                items={[
                  { label: "Status", value: activeLink.expires },
                  { label: "Activity", value: activeLink.views, accent: true },
                ]}
              />
            </div>

            <div className="mt-4">
              <SectionEyebrow>INCLUDED RECORDS</SectionEyebrow>
              <ul className="mt-2 space-y-1.5 text-[13px] text-[#102C3A]">
                {activeLink.records.map((rec) => (
                  <li key={rec}>&bull; {rec}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Share Link</span>
                  </>
                )}
              </button>
              {activeLink.status === "Active" ? (
                <button
                  type="button"
                  onClick={() => handleRevoke(activeLink.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#BA1A1A]/30 bg-white px-4 py-2 text-[13px] font-semibold text-[#BA1A1A] hover:bg-[#BA1A1A]/5"
                >
                  <ShieldOff className="h-4 w-4" />
                  <span>Revoke Link Now</span>
                </button>
              ) : null}
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Read-Only & Revocable"
            text="Shared visit links allow view-only clinical access and expire automatically or immediately upon revocation."
            actionHref="/assistant/summary"
            actionLabel="Open Visit Summary"
          />
        </aside>
      </div>
    </AppShell>
  );
}
