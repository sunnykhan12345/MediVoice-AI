"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { clinicalService } from "@/services/clinicalService";

const PREVIEW_SESSIONS = [
  {
    id: "forearm-dry-skin",
    title: "Forearm Dry Skin (Sample)",
    modality: "Visual + Voice",
    filterKey: "Visual",
    date: "Sample",
    duration: "3m 42s",
    hasPhoto: true,
    photoName: "forearm_check.jpg",
    summary:
      "Sample preview showing how a daylight symptom photo and voice notes appear in your Health Timeline.",
    takeaways: [
      "Faint redness with soft, non-raised borders and no blistering.",
      "Suggested gentle fragrance-free moisturizer and 48-hour follow-up check.",
    ],
  },
  {
    id: "throat-tickle-log",
    title: "Throat Tickle Log (Sample)",
    modality: "Voice",
    filterKey: "Voice",
    date: "Sample",
    duration: "4m 18s",
    hasPhoto: false,
    summary:
      "Sample morning scratchy throat check-in recorded by voice.",
    takeaways: [
      "Symptoms mildest after warm hydration in the morning.",
      "Monitor for fever or worsening soreness.",
    ],
  },
];

const FILTERS = ["All", "Voice", "Visual", "Text"];

export default function HealthTimelinePage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [liveSessions, setLiveSessions] = useState([]);
  const [latestVisual, setLatestVisual] = useState(null);
  const [visualUrl, setVisualUrl] = useState("");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(PREVIEW_SESSIONS[0].id);

  const visualUrlRef = useRef("");

  const replaceVisualUrl = useCallback((url) => {
    if (visualUrlRef.current && visualUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(visualUrlRef.current);
    }
    visualUrlRef.current = url;
    setVisualUrl(url);
  }, []);

  useEffect(() => {
    return () => {
      if (visualUrlRef.current && visualUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(visualUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return;
        setLiveSessions([]);
        setLatestVisual(null);
        replaceVisualUrl("");
        setSelectedId(PREVIEW_SESSIONS[0].id);
      });
      return () => {
        active = false;
      };
    }

    Promise.allSettled([
      aiService.listConversations(),
      clinicalService.visualChecks.list(),
    ]).then(async ([convRes, vcRes]) => {
      if (!active) return;

      const vcItems = vcRes.status === "fulfilled" ? vcRes.value.items || [] : [];
      const firstVc = vcItems[0] || null;
      setLatestVisual(firstVc);
      if (firstVc?._id) {
        try {
          const blob = await clinicalService.visualChecks.downloadImageBlob(
            firstVc._id
          );
          if (active) replaceVisualUrl(URL.createObjectURL(blob));
        } catch {
          if (active) replaceVisualUrl("");
        }
      } else {
        replaceVisualUrl("");
      }

      const convItems =
        convRes.status === "fulfilled" ? convRes.value.items || [] : [];
      const mapped = convItems.map((c) => {
        const mod = String(c.modality || "text").toLowerCase();
        const hasVisualTurn = (c.turns || []).some((t) => Boolean(t.visualCheckId));
        const filterKey =
          mod === "visual" || mod === "multimodal" || hasVisualTurn
            ? "Visual"
            : mod === "voice"
              ? "Voice"
              : "Text";
        const assistantTurns = (c.turns || []).filter((t) => t.role === "assistant");
        const userTurns = (c.turns || []).filter((t) => t.role === "user");
        const linkedVcId =
          (c.turns || []).find((t) => t.visualCheckId)?.visualCheckId || null;
        const matchedVc = linkedVcId
          ? vcItems.find((v) => v._id === linkedVcId) || firstVc
          : null;
        return {
          id: c._id,
          title: c.title || "AI Session",
          modality: c.modality || "Text",
          filterKey,
          date: new Date(c.lastMessageAt || c.createdAt).toLocaleDateString(),
          duration: `${c.turns?.length || 0} turns`,
          hasPhoto: Boolean(linkedVcId || mod === "visual" || mod === "multimodal"),
          photoName:
            matchedVc?.originalName || matchedVc?.title || "Linked visual check",
          summary: userTurns.map((t) => t.text).join(" • ") || c.title,
          takeaways: assistantTurns
            .slice(-3)
            .map((t) => t.text.slice(0, 180)),
        };
      });

      setLiveSessions(mapped);
      setSelectedId(mapped[0]?.id || "");
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId, replaceVisualUrl]);

  const sessions = isAuthenticated ? liveSessions : PREVIEW_SESSIONS;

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

  const activeSession = filtered.find((s) => s.id === selectedId) || filtered[0] || null;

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

          {filtered.length === 0 ? (
            <SurfaceCard className="text-center">
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                {sessions.length === 0
                  ? "No sessions recorded yet"
                  : "No matching sessions"}
              </h2>
              <p className="mt-1 text-[13.5px] text-[#53636C]">
                {sessions.length === 0
                  ? "Start a conversation in Voice Assistant or Text Chat to see your timeline here."
                  : "Try clearing your search or switching modality filters."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/assistant/voice"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
                >
                  <Mic className="h-4 w-4" />
                  <span>Open Voice Assistant</span>
                </Link>
                <Link
                  href="/assistant/chat"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Open Text Chat</span>
                </Link>
              </div>
            </SurfaceCard>
          ) : (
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
          )}
        </div>

        <aside className="space-y-6">
          {activeSession ? (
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
                  {isAuthenticated && visualUrl ? (
                    <div className="flex h-28 flex-col items-center justify-center overflow-hidden rounded-lg border border-[#DCE6E3] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visualUrl}
                        alt={activeSession.photoName}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex h-24 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                      <Camera className="h-5 w-5 text-[#D69A48]" />
                      <span className="mt-1 text-[12px] font-semibold text-[#102C3A]">
                        {latestVisual?.originalName || activeSession.photoName}
                      </span>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="mt-5">
                <SectionEyebrow>SESSION SUMMARY</SectionEyebrow>
                <p className="mt-1.5 text-[13.5px] leading-[21px] text-[#53636C]">
                  {activeSession.summary}
                </p>
              </div>

              {activeSession.takeaways?.length > 0 ? (
                <div className="mt-5">
                  <SectionEyebrow>KEY TAKEAWAYS</SectionEyebrow>
                  <ul className="mt-2 space-y-2 text-[13px] leading-[19px] text-[#102C3A]">
                    {activeSession.takeaways.map((point, idx) => (
                      <li key={`${idx}-${point.slice(0, 16)}`} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#167C80]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-5 space-y-2.5">
                <Link
                  href={
                    isAuthenticated
                      ? `/assistant/voice?conversationId=${activeSession.id}`
                      : "/assistant/voice"
                  }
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
          ) : null}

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
