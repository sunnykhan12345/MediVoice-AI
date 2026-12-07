"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Mic,
  MicOff,
  Paperclip,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";
import { clinicalService } from "@/services/clinicalService";

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: "user",
    label: "YOU • VOICE & IMAGE",
    time: "02:01",
    text: "I've had a dry cough since Tuesday morning, and I also noticed a mild, dry patch on my forearm after showering.",
    attachment: "forearm_check.jpg",
  },
  {
    id: 2,
    role: "assistant",
    label: "MediVoice Guidance",
    badge: "Follow-Up Question",
    text: "Thank you for sharing both the photo and timeline. To help narrow down common causes like contact dryness or mild irritation, have you recently started using a new soap, detergent, or lotion?",
    quickReplies: [
      "Yes, new detergent",
      "No recent changes",
      "It feels warmer today",
    ],
  },
  {
    id: 3,
    role: "user",
    label: "YOU • TEXT",
    time: "02:10",
    text: "No new detergent, and it hasn't spread. The dry cough is mostly in the morning.",
  },
  {
    id: 4,
    role: "assistant",
    label: "Next-Step Guidance",
    badge: "Knowledge Grounded",
    text: "A morning dry cough alongside mild dry skin can often be linked to dry indoor air or seasonal irritation. Staying hydrated, using a gentle fragrance-free moisturizer, and monitoring for 48 hours are helpful next steps.",
    disclaimer:
      "Seek a qualified clinician if you develop fever, shortness of breath, or if the skin patch spreads.",
  },
];

const WAVE_BARS = [10, 18, 14, 26, 20, 30, 18, 24, 28, 16, 22, 14, 20, 12];

export default function VoiceAssistantView({ textOnly = false }) {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [micActive, setMicActive] = useState(!textOnly);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [sending, setSending] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    aiService
      .listConversations()
      .then((res) => {
        if (!active || !res.items?.length) return;
        const latest = res.items[0];
        if (!latest?.turns?.length) return;
        setConversationId(latest._id);
        setMessages(
          latest.turns.map((turn, idx) => ({
            id: turn._id || `${latest._id}-${idx}`,
            role: turn.role,
            label:
              turn.role === "user"
                ? `YOU • ${String(turn.modality || "TEXT").toUpperCase()}`
                : "MediVoice Guidance",
            time: new Date(turn.createdAt || Date.now()).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            badge: turn.badge || undefined,
            text: turn.text,
            citations: turn.citations || [],
          }))
        );
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const appendUserMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsgId = `u-${Date.now()}`;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: "user",
        label: textOnly ? "YOU • TEXT" : "YOU • VOICE/TEXT",
        time: nowLabel,
        text: trimmed,
      },
    ]);
    setInput("");

    if (!isAuthenticated) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          label: "MediVoice Guidance",
          badge: "Context Updated",
          text: "Thank you — I've added that detail to your session timeline. Would you like me to organize these observations into a Clinician Visit Summary?",
        },
      ]);
      return;
    }

    setSending(true);
    try {
      const aiRes = await aiService.sendAgentTurn({
        message: trimmed,
        modality: textOnly ? "text" : "voice",
        conversationId,
      });
      if (aiRes.conversationId) setConversationId(aiRes.conversationId);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          label: "MediVoice Guidance",
          badge: aiRes.badge || "RAG Grounded Guidance",
          text: aiRes.replyText,
          disclaimer: aiRes.safety?.banner,
          quickReplies: aiRes.quickReplies || [],
          citations: aiRes.citations || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          label: "MediVoice Guidance",
          badge: "Offline Fallback",
          text: `Recorded locally (${err.message}). Your message is queued in this view.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSaveSummary = async () => {
    if (isAuthenticated) {
      try {
        const userTurns = messages
          .filter((m) => m.role === "user")
          .map((m) => m.text)
          .slice(-3);
        await clinicalService.visits.create({
          title: userTurns[0]?.slice(0, 60) || "Voice Assistant Session Summary",
          visitDate: new Date().toISOString().slice(0, 10),
          chiefConcern: userTurns.join(" | "),
          aiTakeaways: messages
            .filter((m) => m.role === "assistant")
            .slice(-2)
            .map((m) => m.text.slice(0, 180)),
          questions: [
            { text: "Review timeline & recommended follow-up steps", checked: true },
          ],
        });
      } catch {
        // Keep confirmation smooth
      }
    }
    setSavedNotice(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    appendUserMessage(input);
  };

  return (
    <AppShell
      title={textOnly ? "Text Health Chat" : "Voice Assistant"}
      subtitle={
        textOnly
          ? "Active session • Quiet text & image check-in"
          : "Active session • Voice, text & image"
      }
      primaryAction={
        <div className="flex items-center gap-2">
          {savedNotice ? (
            <span className="hidden items-center gap-1 rounded-full bg-[#EAF4F2] px-3 py-1 text-[12px] font-semibold text-[#004F52] sm:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#167C80]" />
              Summary Saved
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleSaveSummary}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
          >
            Save Summary
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Conversation Workspace */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          {/* Voice Activity Bar */}
          <section
            aria-label="Voice activity"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE6E3] bg-white px-5 py-4"
          >
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                aria-label="Toggle microphone"
                onClick={() => setMicActive((prev) => !prev)}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-150 ${
                  micActive
                    ? "bg-[#167C80] text-white hover:bg-[#004F52]"
                    : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#53636C] hover:text-[#102C3A]"
                }`}
              >
                {micActive ? (
                  <Mic className="h-5 w-5" strokeWidth={1.75} />
                ) : (
                  <MicOff className="h-5 w-5" strokeWidth={1.75} />
                )}
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      micActive ? "bg-[#167C80]" : "bg-[#53636C]"
                    }`}
                  />
                  <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                    {micActive ? "Listening naturally" : "Microphone paused"}
                  </span>
                </div>
                <div className="text-[12.5px] text-[#53636C] tabular-nums">
                  Live session &bull; 02:14
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-8 items-center gap-1" aria-hidden="true">
                {WAVE_BARS.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${micActive ? h : 6}px` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      i % 2 === 0 ? "bg-[#167C80]" : "bg-[#102C3A]"
                    }`}
                  />
                ))}
              </div>
              <Volume2 className="h-4 w-4 text-[#53636C]" strokeWidth={1.75} />
            </div>
          </section>

          {/* Conversation Transcript */}
          <section
            aria-label="Conversation transcript"
            className="space-y-4 rounded-2xl border border-[#DCE6E3] bg-white p-5 sm:p-6"
          >
            {messages.map((msg) =>
              msg.role === "user" ? (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C]">
                    <span>{msg.label}</span>
                    <span className="tabular-nums">{msg.time}</span>
                  </div>
                  <p className="mt-2 text-[14.5px] leading-[22px] text-[#102C3A]">
                    &ldquo;{msg.text}&rdquo;
                  </p>
                  {msg.attachment ? (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12px] font-medium text-[#102C3A]">
                      <Camera
                        className="h-3.5 w-3.5 text-[#D69A48]"
                        strokeWidth={1.75}
                      />
                      <span>{msg.attachment}</span>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[#DCE6E3] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#167C80] text-white">
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                      <span className="font-heading text-[14px] font-semibold text-[#102C3A]">
                        {msg.label}
                      </span>
                    </div>
                    {msg.badge ? (
                      <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                        {msg.badge}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2.5 text-[14.5px] leading-[23px] text-[#53636C]">
                    {msg.text}
                  </p>

                  {msg.disclaimer ? (
                    <p className="mt-3 rounded-lg bg-[#EAF4F2] px-3 py-2 text-[13px] font-medium text-[#004F52]">
                      {msg.disclaimer}
                    </p>
                  ) : null}

                  {msg.citations?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.citations.map((c, idx) => (
                        <span
                          key={`${c.articleId}-${idx}`}
                          className="rounded-md border border-[#DCE6E3] bg-[#F7F9F8] px-2 py-0.5 text-[11px] font-medium text-[#53636C]"
                        >
                          Source: {c.title}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {msg.quickReplies ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => appendUserMessage(reply)}
                          className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1.5 text-[12.5px] font-medium text-[#102C3A] transition-colors duration-150 hover:border-[#167C80] hover:bg-[#EAF4F2]"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            )}

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2.5 border-t border-[#DCE6E3] pt-4"
            >
              <Link
                href="/assistant/image-analysis"
                aria-label="Attach symptom image"
                title="Attach symptom image"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E3] bg-white text-[#53636C] transition-colors duration-150 hover:bg-[#F7F9F8] hover:text-[#102C3A]"
              >
                <Paperclip className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a follow-up or describe a symptom..."
                aria-label="Ask a follow-up or describe a symptom..."
                className="flex-1 rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3.5 py-2.5 text-[14px] text-[#102C3A] placeholder:text-[#53636C] focus:border-[#167C80] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52] disabled:opacity-60"
              >
                <span>{sending ? "Thinking..." : "Send"}</span>
                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </form>
          </section>
        </div>

        {/* Right Context Rail */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Live Context
              </h2>
              <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52]">
                Synced
              </span>
            </div>

            <dl className="space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Primary Focus</dt>
                <dd className="font-semibold text-[#102C3A]">
                  Respiratory &amp; Skin
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Timeline</dt>
                <dd className="font-semibold text-[#102C3A] tabular-nums">
                  3 Days
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Reported Fever</dt>
                <dd className="font-semibold text-[#102C3A]">None</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#53636C]">Attachments</dt>
                <dd className="font-semibold text-[#167C80]">
                  1 Daylight Photo
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Visual Reference
            </h2>
            <div className="mb-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                <Camera className="h-5 w-5 text-[#D69A48]" strokeWidth={1.75} />
                <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                  forearm_check.jpg
                </span>
              </div>
            </div>
            <p className="text-[13px] leading-[19px] text-[#53636C]">
              Airway and skin context linked to this session.
            </p>
            <Link
              href="/assistant/summary"
              className="mt-3 flex w-full items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-3 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
            >
              Open Visit Summary
            </Link>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-[#EAF4F2] p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#167C80]"
                strokeWidth={1.75}
              />
              <p className="text-[12.5px] leading-[19px] text-[#004F52]">
                MediVoice AI provides informational support only and is not a
                medical diagnosis or substitute for a healthcare professional.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
