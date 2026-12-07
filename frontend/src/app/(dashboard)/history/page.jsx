"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Camera, FileText, Mic, MessageSquare } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  SearchInput,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";

const SESSIONS = [
  {
    id: "forearm-dry-skin",
    title: "Forearm Dry Skin",
    modality: "Visual + Voice",
    filterKey: "Visual",
    date: "Dec 5, 2026",
    duration: "3m 42s",
    hasPhoto: true,
    photoName: "forearm_check.jpg",
    summary:
      "Uploaded a daylight photo of a localized dry patch on the forearm following warm showers, paired with voice notes describing mild itching without spreading.",
    takeaways: [
      "Faint redness with soft, non-raised borders and no blistering.",
      "No recent detergent or soap changes reported.",
      "Suggested gentle fragrance-free moisturizer and 48-hour follow-up check.",
    ],
  },
  {
    id: "throat-tickle-log",
    title: "Throat Tickle Log",
    modality: "Voice",
    filterKey: "Voice",
    date: "Dec 2, 2026",
    duration: "4m 18s",
    hasPhoto: false,
    summary:
      "Morning scratchy throat check-in recorded by voice. No fever, swollen glands, or difficulty swallowing reported.",
    takeaways: [
      "Symptoms mildest after warm hydration in the morning.",
      "Linked to dry indoor bedroom air overnight.",
      "Monitor for fever or worsening soreness.",
    ],
  },
  {
    id: "morning-cough-check",
    title: "Morning Cough Check",
    modality: "Voice + 3D",
    filterKey: "Voice",
    date: "Nov 28, 2026",
    duration: "5m 04s",
    hasPhoto: false,
    summary:
      "Reviewed morning dry cough pattern alongside 3D upper airway reference. Symptoms stay brief after waking.",
    takeaways: [
      "Dry cough primarily occurs within 30 minutes of waking.",
      "No wheezing or shortness of breath reported.",
      "Humidifier placement and hydration noted in Care Log.",
    ],
  },
  {
    id: "skincare-qa",
    title: "Skincare Q&A",
    modality: "Text",
    filterKey: "Text",
    date: "Nov 18, 2026",
    duration: "Text check-in",
    hasPhoto: false,
    summary:
      "Text-only conversation reviewing gentle cleanser labels and ceramide barrier creams for winter skin dryness.",
    takeaways: [
      "Compared fragrance-free moisturizer ingredients.",
      "Added Ceramide Barrier Cream to daily Care Tracker.",
    ],
  },
];

const FILTERS = ["All", "Voice", "Visual", "Text"];

export default function HealthTimelinePage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [liveSessions, setLiveSessions] = useState(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(SESSIONS[0].id);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    aiService
      .listConversations()
      .then((res) => {
        if (!active || !res.items?.length) return;
        const mapped = res.items.map((c) => {
          const mod = String(c.modality || "text").toLowerCase();
          const filterKey =
            mod === "visual" || mod === "multimodal"
              ? "Visual"
              : mod === "voice"
                ? "Voice"
                : "Text";
          const assistantTurns = (c.turns || []).filter((t) => t.role === "assistant");
          const userTurns = (c.turns || []).filter((t) => t.role === "user");
          return {
            id: c._id,
            title: c.title || "AI Session",
            modality: c.modality || "Text",
            filterKey,
            date: new Date(c.lastMessageAt || c.createdAt).toLocaleDateString(),
            duration: `${c.turns?.length || 0} turns`,
            hasPhoto: mod === "visual" || mod === "multimodal",
            photoName: "Encrypted visual context",
            summary: userTurns[0]?.text || c.title,
            takeaways: assistantTurns.slice(-3).map((t) => t.text.slice(0, 160)),
          };
        });
        setLiveSessions(mapped);
        setSelectedId(mapped[0].id);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const sessions = isAuthenticated && liveSessions ? liveSessions : SESSIONS;

  const filtered = useMemo(() => {
    return sessions.filter((s) => {
      const matchesFilter = filter === "All" || s.filterKey === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [sessions, filter, query]);

  const activeSession =
    filtered.find((s) => s.id === selectedId) || filtered[0] || sessions[0];

  return (
    <AppShell
      title="Health Timeline"
      subtitle="Your voice, text & visual history"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard className="space-y-4">
            <FilterPills
              options={FILTERS}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} sessions logged`}
            />
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search timeline sessions"
            />
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((session) => {
              const selected = activeSession?.id === session.id;
              const Icon =
                session.filterKey === "Visual"
                  ? Camera
                  : session.filterKey === "Text"
                    ? MessageSquare
                    : Mic;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setSelectedId(session.id)}
                  className={`w-full rounded-2xl border p-5 text-left transition-colors duration-150 ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div>
                        <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                          {session.title}
                        </h2>
                        <div className="text-[12.5px] text-[#53636C]">
                          {session.date} &bull; {session.duration}
                        </div>
                      </div>
                    </div>
                    <StatusBadge tone={selected ? "teal" : "mint"}>
                      {session.modality}
                    </StatusBadge>
                  </div>
                  <p className="mt-3 line-clamp-2 text-[13.5px] leading-[21px] text-[#53636C]">
                    {session.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                {activeSession.title}
              </h2>
              <StatusBadge>{activeSession.modality}</StatusBadge>
            </div>
            <p className="mt-1 text-[12.5px] text-[#53636C]">
              {activeSession.date} &bull; {activeSession.duration}
            </p>

            {activeSession.hasPhoto ? (
              <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
                <div className="flex h-24 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                  <Camera className="h-5 w-5 text-[#D69A48]" />
                  <span className="mt-1 text-[12px] font-semibold text-[#102C3A]">
                    {activeSession.photoName}
                  </span>
                </div>
              </div>
            ) : null}

            <div className="mt-5">
              <SectionEyebrow>SESSION SUMMARY</SectionEyebrow>
              <p className="mt-1.5 text-[13.5px] leading-[21px] text-[#53636C]">
                {activeSession.summary}
              </p>
            </div>

            <div className="mt-5">
              <SectionEyebrow>KEY TAKEAWAYS</SectionEyebrow>
              <ul className="mt-2 space-y-2 text-[13px] leading-[19px] text-[#102C3A]">
                {activeSession.takeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#167C80]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href="/assistant/voice"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Mic className="h-4 w-4" />
                <span>Resume in Voice Assistant</span>
              </Link>
              <Link
                href="/assistant/summary"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <FileText className="h-4 w-4" />
                <span>Prepare Visit Summary</span>
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Clinician Visit Prep"
            text="Combine timeline logs and symptom photos into a clean summary before your next appointment."
            actionHref="/assistant/summary"
            actionLabel="Open Visit Summary"
          />
        </aside>
      </div>
    </AppShell>
  );
}
