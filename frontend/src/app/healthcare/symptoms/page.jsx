"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Mic } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  KeyValueList,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const FOCUS_OPTIONS = [
  "Skin or Rash",
  "Throat",
  "Cough",
  "Headache",
  "Fatigue",
];
const DURATION_OPTIONS = ["Today", "1–3 days", "4–7 days", "1+ week"];
const COMFORT_OPTIONS = ["Mild", "Moderate", "Severe"];

export default function SymptomCheckinPage() {
  const [focus, setFocus] = useState("Skin or Rash");
  const [duration, setDuration] = useState("1–3 days");
  const [comfort, setComfort] = useState("Mild");
  const [note, setNote] = useState("");

  const checkInPrompt = `I am checking ${focus} (${comfort.toLowerCase()}, lasting ${duration}).${note.trim() ? ` Context: ${note.trim()}` : ""}`;
  const voiceHref = `/assistant/voice?prompt=${encodeURIComponent(checkInPrompt)}`;
  const chatHref = `/assistant/chat?prompt=${encodeURIComponent(checkInPrompt)}`;
  const imageHref = `/assistant/image-analysis?area=${encodeURIComponent(focus)}&note=${encodeURIComponent(note.trim() || `${comfort} • ${duration}`)}`;

  return (
    <AppShell
      title="Symptom Check-In"
      subtitle="Guided intake before voice or visual review"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard className="space-y-6">
            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                1. What are you checking?
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {FOCUS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFocus(opt)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                      focus === opt
                        ? "bg-[#167C80] text-white"
                        : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#102C3A] hover:border-[#167C80]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                2. How long has it lasted?
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDuration(opt)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                      duration === opt
                        ? "bg-[#167C80] text-white"
                        : "border border-[#DCE6E3] bg-[#F7F9F8] text-[#102C3A] hover:border-[#167C80]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                3. Comfort level
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {COMFORT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setComfort(opt)}
                    className={`rounded-xl border py-2.5 text-[13.5px] font-semibold transition-colors ${
                      comfort === opt
                        ? "border-[#167C80] bg-[#EAF4F2] text-[#004F52]"
                        : "border-[#DCE6E3] bg-white text-[#102C3A] hover:bg-[#F7F9F8]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-heading text-[15px] font-semibold text-[#102C3A]">
                Optional context note
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add triggers, skincare changes, or morning timing..."
                className="w-full rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
              />
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Check-In Summary
              </h2>
              <StatusBadge>Ready</StatusBadge>
            </div>

            <KeyValueList
              items={[
                { label: "Focus Area", value: focus, accent: true },
                { label: "Duration", value: duration },
                { label: "Comfort Level", value: comfort },
              ]}
            />

            <div className="mt-5 space-y-2.5">
              <Link
                href={voiceHref}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Mic className="h-4 w-4" />
                <span>Start Voice Session</span>
              </Link>
              <Link
                href={chatHref}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <span>Continue in Text Chat</span>
              </Link>
              <Link
                href={imageHref}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <Camera className="h-4 w-4 text-[#167C80]" />
                <span>Attach Symptom Photo</span>
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            tone="danger"
            title="Urgent Symptoms"
            text="Seek immediate emergency care if you experience chest pain, difficulty breathing, sudden swelling, or high fever."
          />
        </aside>
      </div>
    </AppShell>
  );
}
