"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Link2,
  Plus,
  Sparkles,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";
import { clinicalService } from "@/services/clinicalService";

const SAMPLE_ENTRIES = [
  {
    title: "Forearm Dry Skin (Sample)",
    meta: "Sample • Visual + Voice",
    detail: "Sample preview of how saved sessions and symptom logs appear here.",
  },
];

const SAMPLE_QUESTIONS = [
  {
    id: "sample-1",
    text: "Could dry indoor air explain these symptoms?",
    checked: true,
  },
];

export default function VisitSummaryPage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [visits, setVisits] = useState([]);
  const [selectedVisitId, setSelectedVisitId] = useState("");
  const [conversations, setConversations] = useState([]);
  const [visualChecks, setVisualChecks] = useState([]);
  const [attachedPhotoUrl, setAttachedPhotoUrl] = useState("");
  const [questions, setQuestions] = useState(SAMPLE_QUESTIONS);
  const [newQuestion, setNewQuestion] = useState("");
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const photoUrlRef = useRef("");

  const replacePhotoUrl = useCallback((url) => {
    if (photoUrlRef.current && photoUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(photoUrlRef.current);
    }
    photoUrlRef.current = url;
    setAttachedPhotoUrl(url);
  }, []);

  useEffect(() => {
    return () => {
      if (photoUrlRef.current && photoUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(photoUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return;
        setVisits([]);
        setSelectedVisitId("");
        setConversations([]);
        setVisualChecks([]);
        setQuestions(SAMPLE_QUESTIONS);
        replacePhotoUrl("");
      });
      return () => {
        active = false;
      };
    }

    Promise.allSettled([
      clinicalService.visits.list(),
      aiService.listConversations(),
      clinicalService.visualChecks.list(),
    ]).then(async ([visitsRes, convRes, vcRes]) => {
      if (!active) return;

      const visitItems =
        visitsRes.status === "fulfilled" ? visitsRes.value.items || [] : [];
      const convItems =
        convRes.status === "fulfilled" ? convRes.value.items || [] : [];
      const vcItems = vcRes.status === "fulfilled" ? vcRes.value.items || [] : [];

      setVisits(visitItems);
      setConversations(convItems);
      setVisualChecks(vcItems);

      const activeVisit = visitItems[0] || null;
      setSelectedVisitId(activeVisit?._id || "");
      setQuestions(
        activeVisit?.questions?.length
          ? activeVisit.questions.map((q, idx) => ({
              id: q._id || `q-${idx}`,
              text: q.text,
              checked: Boolean(q.checked),
            }))
          : []
      );

      const targetVcId = activeVisit?.visualCheckIds?.[0] || vcItems[0]?._id;
      if (targetVcId) {
        try {
          const blob = await clinicalService.visualChecks.downloadImageBlob(
            targetVcId
          );
          if (active) replacePhotoUrl(URL.createObjectURL(blob));
        } catch {
          if (active) replacePhotoUrl("");
        }
      } else {
        replacePhotoUrl("");
      }
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId, replacePhotoUrl]);

  const activeVisit =
    visits.find((v) => v._id === selectedVisitId) || visits[0] || null;

  const selectVisit = async (visit) => {
    setSelectedVisitId(visit._id);
    setQuestions(
      (visit.questions || []).map((q, idx) => ({
        id: q._id || `q-${idx}`,
        text: q.text,
        checked: Boolean(q.checked),
      }))
    );
    const targetVcId = visit.visualCheckIds?.[0] || visualChecks[0]?._id;
    if (targetVcId) {
      try {
        const blob = await clinicalService.visualChecks.downloadImageBlob(
          targetVcId
        );
        replacePhotoUrl(URL.createObjectURL(blob));
      } catch {
        replacePhotoUrl("");
      }
    } else {
      replacePhotoUrl("");
    }
  };

  const handleGenerateFromSessions = async () => {
    if (!isAuthenticated || creating) return;
    setCreating(true);
    setErrorMsg("");
    try {
      const latestConv = conversations[0];
      const userTurns = (latestConv?.turns || [])
        .filter((t) => t.role === "user")
        .map((t) => t.text);
      const assistantTurns = (latestConv?.turns || [])
        .filter((t) => t.role === "assistant")
        .map((t) => t.text.slice(0, 180));

      const res = await clinicalService.visits.create({
        title: latestConv?.title || "Symptom & Visual Visit Summary",
        visitDate: new Date().toISOString().slice(0, 10),
        chiefConcern:
          userTurns.join(" | ") ||
          visualChecks[0]?.observations?.surface ||
          "Symptom & visual tracking review",
        symptomTimeline: conversations.slice(0, 3).map((c) => c.title),
        aiTakeaways:
          assistantTurns.length > 0
            ? assistantTurns.slice(-3)
            : visualChecks[0]?.observations?.notes
              ? [visualChecks[0].observations.notes]
              : ["Prepared from MediVoice session logs."],
        visualCheckIds: visualChecks[0]?._id ? [visualChecks[0]._id] : [],
        questions: [
          {
            text: "Review symptom timeline and any uploaded visual checks",
            checked: true,
          },
        ],
      });

      setVisits((prev) => [res.item, ...prev]);
      await selectVisit(res.item);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to generate visit summary.");
    } finally {
      setCreating(false);
    }
  };

  const persistQuestions = async (nextQuestions) => {
    setQuestions(nextQuestions);
    if (isAuthenticated && activeVisit?._id) {
      try {
        const res = await clinicalService.visits.updateQuestions(
          activeVisit._id,
          nextQuestions.map((q) => ({ text: q.text, checked: q.checked }))
        );
        setVisits((prev) =>
          prev.map((v) => (v._id === activeVisit._id ? res.item : v))
        );
      } catch (err) {
        setErrorMsg(err?.message || "Failed to save question update.");
      }
    }
  };

  const toggleQuestion = (id) => {
    const next = questions.map((q) =>
      q.id === id ? { ...q, checked: !q.checked } : q
    );
    persistQuestions(next);
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;
    const next = [...questions, { id: `q-${Date.now()}`, text: trimmed, checked: true }];
    setNewQuestion("");
    persistQuestions(next);
  };

  const symptomEntries = isAuthenticated
    ? activeVisit
      ? [
          ...(activeVisit.chiefConcern
            ? [
                {
                  title: activeVisit.title,
                  meta: activeVisit.visitDate || new Date(activeVisit.createdAt).toLocaleDateString(),
                  detail: activeVisit.chiefConcern,
                },
              ]
            : []),
          ...(activeVisit.aiTakeaways || []).map((takeaway, idx) => ({
            title: `Key Takeaway ${idx + 1}`,
            meta: "AI Summary",
            detail: takeaway,
          })),
        ]
      : conversations.slice(0, 3).map((c) => ({
          title: c.title || "AI Session",
          meta: `${new Date(c.lastMessageAt || c.createdAt).toLocaleDateString()} • ${c.modality || "text"}`,
          detail:
            (c.turns || []).find((t) => t.role === "user")?.text ||
            c.title ||
            "Session logged",
        }))
    : SAMPLE_ENTRIES;

  const attachedVisual =
    visualChecks.find((v) => v._id === activeVisit?.visualCheckIds?.[0]) ||
    visualChecks[0] ||
    null;

  const handleCopyBrief = () => {
    const lines = [
      `MediVoice Visit Brief: ${activeVisit?.title || "Symptom Summary"}`,
      activeVisit?.visitDate ? `Date: ${activeVisit.visitDate}` : "",
      ...symptomEntries.map((e) => `- ${e.title}: ${e.detail}`),
      questions.length
        ? `Questions:\n${questions
            .filter((q) => q.checked)
            .map((q) => `  * ${q.text}`)
            .join("\n")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(lines).catch(() => null);
      }
    } catch {
      // Ignore clipboard permission restrictions
    }
  };

  return (
    <AppShell
      title="Visit Summary"
      subtitle="Pre-appointment brief • Saved sessions & photos"
      primaryAction={
        isAuthenticated ? (
          <button
            type="button"
            disabled={creating}
            onClick={handleGenerateFromSessions}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>{creating ? "Generating..." : "New Visit Summary"}</span>
          </button>
        ) : null
      }
    >
      {errorMsg ? (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-[#C84B31]/30 bg-[#FEF2F0] px-4 py-3 text-[13.5px] text-[#8F2D19]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Health Timeline</span>
            </Link>
            <span className="text-[12.5px] font-medium text-[#53636C]">
              {activeVisit
                ? `Prepared ${activeVisit.visitDate || new Date(activeVisit.createdAt).toLocaleDateString()}`
                : isAuthenticated
                  ? "Live session draft"
                  : "Sample preview"}
            </span>
          </div>

          {isAuthenticated && visits.length > 1 ? (
            <SurfaceCard className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-[#53636C]">
                Saved Summaries:
              </span>
              {visits.map((v) => (
                <button
                  key={v._id}
                  type="button"
                  onClick={() => selectVisit(v)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                    activeVisit?._id === v._id
                      ? "bg-[#167C80] text-white"
                      : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#102C3A] hover:border-[#167C80]"
                  }`}
                >
                  {v.title}
                </button>
              ))}
            </SurfaceCard>
          ) : null}

          <SurfaceCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Symptom Log
              </h2>
              <StatusBadge>{symptomEntries.length} Entries</StatusBadge>
            </div>
            {symptomEntries.length === 0 ? (
              <p className="text-[13.5px] text-[#53636C]">
                No saved visit summaries or conversations yet. Start a Voice or Text session, or click{" "}
                <button
                  type="button"
                  onClick={handleGenerateFromSessions}
                  className="font-semibold text-[#167C80] underline"
                >
                  New Visit Summary
                </button>{" "}
                after uploading a photo.
              </p>
            ) : (
              <div className="divide-y divide-[#DCE6E3]">
                {symptomEntries.map((entry, idx) => (
                  <div
                    key={`${idx}-${entry.title}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {entry.title}
                      </span>
                      <span className="text-[12px] font-medium text-[#53636C]">
                        {entry.meta}
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[#53636C]">
                      {entry.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
              Questions to Ask
            </h2>
            <p className="mt-1 text-[13px] text-[#53636C]">
              {activeVisit?.providerName
                ? `Check off priorities for your upcoming appointment with ${activeVisit.providerName}.`
                : "Check off priorities for your upcoming clinician appointment."}
            </p>

            <div className="mt-4 space-y-2.5">
              {questions.length === 0 ? (
                <p className="text-[13px] text-[#53636C]">
                  No questions added yet. Add one below.
                </p>
              ) : (
                questions.map((q) => (
                  <label
                    key={q.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5 hover:border-[#167C80]"
                  >
                    <input
                      type="checkbox"
                      checked={q.checked}
                      onChange={() => toggleQuestion(q.id)}
                      className="mt-1 h-4 w-4 accent-[#167C80]"
                    />
                    <span className="text-[13.5px] leading-[20px] text-[#102C3A]">
                      {q.text}
                    </span>
                  </label>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddQuestion}
              className="mt-4 flex flex-wrap gap-2.5"
            >
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Add a question for your doctor"
                className="min-w-[220px] flex-1 rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Question</span>
              </button>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Attached Photo
              </h2>
              <span className="text-[12px] text-[#53636C]">
                {attachedVisual
                  ? new Date(attachedVisual.createdAt).toLocaleDateString()
                  : isAuthenticated
                    ? "None"
                    : "Sample"}
              </span>
            </div>
            <div className="mb-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              {isAuthenticated ? (
                attachedVisual ? (
                  attachedPhotoUrl ? (
                    <div className="space-y-1.5">
                      <div className="flex h-28 items-center justify-center overflow-hidden rounded-lg border border-[#DCE6E3] bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={attachedPhotoUrl}
                          alt={attachedVisual.originalName || attachedVisual.title}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <p className="truncate text-center text-[12px] font-semibold text-[#102C3A]">
                        {attachedVisual.originalName || attachedVisual.title}
                      </p>
                    </div>
                  ) : (
                    <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-white">
                      <Camera className="h-5 w-5 text-[#167C80]" />
                      <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                        {attachedVisual.originalName || attachedVisual.title}
                      </span>
                    </div>
                  )
                ) : (
                  <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-dashed border-[#DCE6E3] bg-white text-center">
                    <Camera className="h-5 w-5 text-[#53636C]" />
                    <span className="mt-1.5 text-[12px] font-medium text-[#53636C]">
                      No photo attached yet
                    </span>
                  </div>
                )
              ) : (
                <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                  <Camera className="h-5 w-5 text-[#D69A48]" />
                  <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                    forearm_check.jpg (Sample)
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Visit Brief Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Visit Brief</span>
                </>
              )}
            </button>

            <Link
              href={
                activeVisit?._id
                  ? `/assistant/share-link?visitId=${activeVisit._id}`
                  : "/assistant/share-link"
              }
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
            >
              <Link2 className="h-4 w-4" />
              <span>Create Shareable Visit Link</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Visit Context Only"
            text="This summary organizes your personal symptom notes for clinician review and is not a formal medical diagnosis."
          />
        </aside>
      </div>
    </AppShell>
  );
}
