"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, CheckCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  FilterPills,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_ALERTS = [
  {
    id: 1,
    title: "48-Hour Photo Follow-Up",
    category: "Reminders",
    unread: true,
    time: "Today • 9:00 AM",
    description:
      "Compare your forearm dryness photo in natural daylight to track any change over 48 hours.",
    ctaLabel: "Open Visual Check",
    ctaHref: "/assistant/image-analysis",
  },
  {
    id: 2,
    title: "Visit Summary Ready",
    category: "Updates",
    unread: true,
    time: "Dec 5 • 4:15 PM",
    description:
      "Your 7-day Respiratory & Skin brief is formatted and ready to review before your Dec 9 appointment.",
    ctaLabel: "View Visit Summary",
    ctaHref: "/assistant/summary",
  },
  {
    id: 3,
    title: "Recommended Guide: Dry Skin vs. Irritation",
    category: "Reminders",
    unread: false,
    time: "Dec 4 • 11:20 AM",
    description:
      "Clinician-reviewed plain-language notes matched to your recent forearm check.",
    ctaLabel: "Open Guide",
    ctaHref: "/assistant/knowledge",
  },
];

export default function NotificationsPage() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [filter, setFilter] = useState("All");

  const unreadCount = alerts.filter((a) => a.unread).length;

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === "Unread") return a.unread;
      if (filter === "Reminders") return a.category === "Reminders";
      return true;
    });
  }, [alerts, filter]);

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  };

  return (
    <AppShell
      title="Care Alerts"
      subtitle="Follow-up reminders & updates"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard className="flex flex-wrap items-center justify-between gap-3">
            <FilterPills
              options={["All", "Unread", "Reminders"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${unreadCount} unread`}
            />
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
            >
              <CheckCheck className="h-3.5 w-3.5 text-[#167C80]" />
              <span>Mark all read</span>
            </button>
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((item) => (
              <SurfaceCard key={item.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                      <Bell className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                          {item.title}
                        </h2>
                        {item.unread ? <StatusBadge>New</StatusBadge> : null}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#53636C]">
                        {item.time}
                      </div>
                      <p className="mt-2 text-[13.5px] leading-[21px] text-[#53636C]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={item.ctaHref}
                    className="shrink-0 rounded-lg bg-[#167C80] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
                  >
                    {item.ctaLabel}
                  </Link>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#BA1A1A]/25 bg-[#BA1A1A]/5 p-5">
            <div className="flex items-center gap-2 text-[#BA1A1A]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <h2 className="font-heading text-[16px] font-semibold">
                When to Seek Urgent Care
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] leading-[19px] text-[#102C3A]">
              <li>&bull; Sudden shortness of breath or chest tightness</li>
              <li>&bull; High fever or rapidly spreading skin redness</li>
              <li>&bull; Swelling around lips, face, or throat</li>
            </ul>
            <Link
              href="/help-support"
              className="mt-3 inline-block text-[12.5px] font-semibold text-[#BA1A1A] underline"
            >
              Open Emergency Resources &rarr;
            </Link>
          </section>

          <SurfaceCard>
            <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
              Reminder Preferences
            </h2>
            <p className="mt-1.5 text-[13px] leading-[19px] text-[#53636C]">
              Control evening check-in prompts, refill alerts, and visual
              follow-up notifications.
            </p>
            <Link
              href="/settings/preferences"
              className="mt-3 inline-block text-[13px] font-semibold text-[#167C80] hover:text-[#004F52]"
            >
              Manage notification settings &rarr;
            </Link>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
