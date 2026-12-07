"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Mic,
  MicOff,
  PhoneOff,
  Share2,
  Video,
  VideoOff,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { clinicalService } from "@/services/clinicalService";

const INITIAL_TOPICS = [
  { id: 1, text: "Morning dry cough pattern (3 days)", checked: true },
  { id: 2, text: "Forearm dry skin patch photo review", checked: true },
  { id: 3, text: "Confirm fragrance-free moisturizer options", checked: false },
];

export default function TelehealthVideoVisitPage() {
  const { isAuthenticated } = useAuth();
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [ended, setEnded] = useState(false);
  const [roomInfo, setRoomInfo] = useState(null);
  const [topics, setTopics] = useState(INITIAL_TOPICS);
  const [notes, setNotes] = useState(
    "Dr. Rostova reviewed forearm_check.jpg and discussed indoor humidifier settings."
  );
  const [savedNotes, setSavedNotes] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    (async () => {
      try {
        const listRes = await clinicalService.appointments.list();
        let visit = listRes.items?.find((a) => a.visitType === "telehealth") || listRes.items?.[0];
        if (!visit) {
          const created = await clinicalService.appointments.create({
            providerName: "Dr. Elena Rostova, MD",
            specialty: "UCSF Primary Care",
            visitType: "telehealth",
            scheduledAt: new Date().toISOString(),
            reason: "Follow-up consultation",
          });
          visit = created.item;
        }
        const tokenRes = await clinicalService.telehealth.createToken(visit._id, "patient");
        if (active) setRoomInfo(tokenRes);
      } catch {
        // Keep preview state when offline
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const toggleTopic = (id) => {
    setTopics((prev) =>
      prev.map((t) => (t.id === id ? { ...t, checked: !t.checked } : t))
    );
  };

  return (
    <AppShell
      title="Telehealth Video Visit"
      subtitle="Dr. Elena Rostova • UCSF Primary Care"
      primaryAction={
        <Link
          href="/assistant/share-link"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Share2 className="h-4 w-4" />
          <span>Share Records</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="overflow-hidden rounded-2xl border border-[#DCE6E3] bg-[#102C3A] p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#167C80] px-2.5 py-0.5 text-[11.5px] font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  {ended ? "Visit Ended" : "Connected"}
                </span>
                <span className="text-[12.5px] text-white/80 tabular-nums">
                  12:34
                </span>
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#EAF4F2]">
                {roomInfo?.roomId ? `Encrypted Room • ${roomInfo.roomId.slice(-6)}` : "Encrypted Visit"}
              </span>
            </div>

            <div className="relative my-6 flex h-[270px] flex-col items-center justify-center rounded-xl border border-white/10 bg-white/5 sm:h-[320px]">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#167C80] font-heading text-[24px] font-bold text-white">
                ER
              </div>
              <div className="mt-3 font-heading text-[17px] font-semibold">
                Dr. Elena Rostova, MD
              </div>
              <div className="text-[12.5px] text-white/70">
                UCSF Primary Care &bull; HD Audio &amp; Video
              </div>

              <div className="absolute right-3 bottom-3 rounded-xl border border-white/15 bg-[#102C3A]/95 px-3.5 py-2.5 text-left">
                <div className="text-[12px] font-semibold text-white">
                  Maya Patel (You)
                </div>
                <div className="text-[11px] text-[#EAF4F2]">
                  {videoOff ? "Camera paused" : "Camera on"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors ${
                  muted
                    ? "bg-[#D69A48] text-[#102C3A]"
                    : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {muted ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
                <span>{muted ? "Unmute" : "Mute"}</span>
              </button>

              <button
                type="button"
                onClick={() => setVideoOff((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors ${
                  videoOff
                    ? "bg-[#D69A48] text-[#102C3A]"
                    : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {videoOff ? (
                  <VideoOff className="h-4 w-4" />
                ) : (
                  <Video className="h-4 w-4" />
                )}
                <span>{videoOff ? "Start Video" : "Stop Video"}</span>
              </button>

              <button
                type="button"
                onClick={() => setEnded(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#BA1A1A] px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90"
              >
                <PhoneOff className="h-4 w-4" />
                <span>End Visit</span>
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SurfaceCard className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                Medications
              </div>
              <div className="mt-1 font-heading text-[16px] font-bold text-[#102C3A]">
                2 active
              </div>
            </SurfaceCard>
            <SurfaceCard className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                Visual Checks
              </div>
              <div className="mt-1 font-heading text-[16px] font-bold text-[#167C80]">
                1 shared
              </div>
            </SurfaceCard>
            <SurfaceCard className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.7px] text-[#53636C]">
                Last BP
              </div>
              <div className="mt-1 font-heading text-[16px] font-bold text-[#102C3A] tabular-nums">
                118/76 mmHg
              </div>
            </SurfaceCard>
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Topics to Discuss
              </h2>
              <StatusBadge>{topics.length} items</StatusBadge>
            </div>
            <div className="space-y-2">
              {topics.map((t) => (
                <label
                  key={t.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3"
                >
                  <input
                    type="checkbox"
                    checked={t.checked}
                    onChange={() => toggleTopic(t.id)}
                    className="mt-1 h-4 w-4 accent-[#167C80]"
                  />
                  <span className="text-[13px] text-[#102C3A]">{t.text}</span>
                </label>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-2 font-heading text-[17px] font-semibold text-[#102C3A]">
              Visit Notes
            </h2>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3 text-[13px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSavedNotes(true);
                setTimeout(() => setSavedNotes(false), 2000);
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {savedNotes ? "Saved to Visit Summary" : "Save to Visit Summary"}
              </span>
            </button>
          </SurfaceCard>

          <DisclaimerBanner
            title="Post-Visit Summary"
            text="Review your notes, action items, and shared photos anytime after your call ends."
            actionHref="/assistant/summary"
            actionLabel="Open Visit Summary"
          />
        </aside>
      </div>
    </AppShell>
  );
}
