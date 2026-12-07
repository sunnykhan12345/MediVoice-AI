"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Mic,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";

const QUICK_ACTIONS = [
  {
    title: "Start Voice Session",
    description: "Speak naturally with real-time AI follow-up.",
    href: "/assistant/voice",
    icon: Mic,
  },
  {
    title: "Describe Symptoms",
    description: "Start a structured text check-in anytime.",
    href: "/healthcare/symptoms",
    icon: MessageSquare,
  },
  {
    title: "Upload Health Image",
    description: "Share a clear photo for visual context.",
    href: "/assistant/image-analysis",
    icon: Camera,
  },
];

const RECENT_CONVERSATIONS = [
  {
    title: "Morning Throat Scratchiness",
    meta: "Dec 2 • Voice session • 4m 18s",
    status: "Summary Saved",
    href: "/history",
  },
  {
    title: "Seasonal Skin Dryness Check",
    meta: "Nov 26 • Image + Text • 2 attachments",
    status: "Reviewed",
    href: "/history",
  },
  {
    title: "Hydration & Sleep Fatigue",
    meta: "Nov 18 • Text check-in • Follow-up complete",
    status: "Completed",
    href: "/history",
  },
];

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { activeProfile } = useProfiles();
  const [liveConversations, setLiveConversations] = useState(null);

  const fullName = activeProfile?.fullName || user?.fullName || "Maya Patel";
  const firstName = fullName.split(/\s+/)[0] || "Maya";

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    aiService
      .listConversations()
      .then((res) => {
        if (!active || !res.items?.length) return;
        setLiveConversations(
          res.items.slice(0, 3).map((c) => ({
            title: c.title,
            meta: `${new Date(c.lastMessageAt || c.createdAt).toLocaleDateString()} • ${c.modality} • ${c.turns?.length || 0} turns`,
            status: "Saved",
            href: "/history",
          }))
        );
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfile?._id]);

  const recentConversations =
    isAuthenticated && liveConversations ? liveConversations : RECENT_CONVERSATIONS;

  return (
    <AppShell
      title={`Welcome back, ${firstName}`}
      subtitle={
        activeProfile?.primaryFocus
          ? `${activeProfile.primaryFocus} • Context memory active`
          : "Saturday, Dec 5 • Context memory active"
      }
      primaryAction={
        <Link
          href="/assistant/voice"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>New Conversation</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Main Column */}
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-label="Start an interaction"
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group rounded-2xl border border-[#DCE6E3] bg-white p-5 transition-colors duration-150 hover:border-[#167C80]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80] transition-colors duration-150 group-hover:bg-[#167C80] group-hover:text-white">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h2 className="mt-4 font-heading text-[16px] leading-[22px] font-semibold text-[#102C3A]">
                    {action.title}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-[20px] text-[#53636C]">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4F2] px-3 py-1 text-[11.5px] font-semibold text-[#004F52]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#167C80]" />
                Ongoing Session
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] text-[#53636C]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                Updated 14m ago
              </span>
            </div>

            <h2 className="mt-3 font-heading text-[21px] leading-[28px] font-semibold text-[#102C3A]">
              Respiratory &amp; Skin Check
            </h2>

            <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C] italic">
              &ldquo;I&apos;ve had a dry cough since Tuesday morning and noticed
              a mild, dry patch on my forearm after showering.&rdquo;
            </p>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.8px] text-[#004F52]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                LATEST GUIDANCE
              </div>
              <p className="mt-1.5 text-[14px] leading-[22px] text-[#102C3A]">
                Monitor mild surface irritation for 48 hours and note any new
                skincare products. Consult a clinician if shortness of breath or
                fever develops.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE6E3] pt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded border border-[#D69A48]/40 bg-[#FFEEDD]">
                    <Camera className="h-3 w-3 text-[#D69A48]" strokeWidth={1.75} />
                  </span>
                  <span className="text-[12.5px] font-medium text-[#102C3A]">
                    forearm_check.jpg
                  </span>
                </div>
                <span className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-0.5 text-[11.5px] font-medium text-[#53636C]">
                  Voice
                </span>
                <span className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-0.5 text-[11.5px] font-medium text-[#53636C]">
                  Image
                </span>
                <span className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-0.5 text-[11.5px] font-medium text-[#53636C]">
                  3 Follow-Ups
                </span>
              </div>

              <Link
                href="/assistant/voice"
                className="inline-flex items-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
              >
                <span>Resume Conversation</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Recent Conversations
              </h2>
              <Link
                href="/history"
                className="text-[13.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
              >
                View all &rarr;
              </Link>
            </div>

            <div className="divide-y divide-[#DCE6E3]">
              {recentConversations.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="-mx-2 flex items-center justify-between gap-4 rounded-xl px-2 py-3.5 transition-colors duration-150 hover:bg-[#F7F9F8]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4F2] text-[#167C80]">
                      <FileText className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[14.5px] font-semibold text-[#102C3A]">
                        {item.title}
                      </div>
                      <div className="truncate text-[12.5px] text-[#53636C]">
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-1 text-[11.5px] font-semibold text-[#102C3A]">
                    <CheckCircle2
                      className="h-3 w-3 text-[#167C80]"
                      strokeWidth={1.75}
                    />
                    {item.status}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Right Aside Rail */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Visual Context
              </h2>
              <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52] tabular-nums">
                2 Saved
              </span>
            </div>

            <div className="mb-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D69A48] bg-[#D69A48]/25">
                  <Camera className="h-4 w-4 text-[#462A00]" strokeWidth={1.75} />
                </span>
                <span className="mt-2 text-[12px] font-semibold text-[#102C3A]">
                  forearm_check.jpg
                </span>
                <span className="text-[11px] text-[#53636C]">
                  Daylight photo • Linked
                </span>
              </div>
            </div>

            <Link
              href="/assistant/image-analysis"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8]"
            >
              Open Visual Check
            </Link>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Context Memory
            </h2>

            <dl className="space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between gap-3 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Preferred Mode</dt>
                <dd className="font-semibold text-[#102C3A]">Full Multimodal</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Active Focus</dt>
                <dd className="font-semibold text-[#167C80]">
                  Respiratory &amp; Skin
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#53636C]">Known Allergies</dt>
                <dd className="font-semibold text-[#102C3A]">None listed</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-[#EAF4F2] p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#167C80]"
                strokeWidth={1.75}
              />
              <p className="text-[12.5px] leading-[19px] text-[#004F52]">
                Informational support only &mdash; not a medical diagnosis or
                substitute for a qualified clinician.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
