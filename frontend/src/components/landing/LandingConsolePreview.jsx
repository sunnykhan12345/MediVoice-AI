"use client";

import { useState } from "react";
import {
  Activity,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  History,
  LayoutGrid,
  Lock,
  Maximize2,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";

const RAIL_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "voice", label: "Voice Assistant", icon: Mic },
  { id: "visual", label: "Visual Check", icon: Camera },
  { id: "history", label: "History", icon: History },
  { id: "privacy", label: "Privacy", icon: Lock },
];

const WAVEFORM_HEIGHTS = [
  14, 24, 18, 34, 28, 42, 22, 36, 46, 30, 20, 38, 44, 26, 18, 32, 24, 16, 28,
  20, 14,
];

export default function LandingConsolePreview() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isListening, setIsListening] = useState(true);

  return (
    <div className="mx-auto max-w-[1140px] rounded-2xl border border-[#DCE6E3] bg-white shadow-[0_16px_40px_-12px_rgba(16,44,58,0.08)] overflow-hidden text-left">
      {/* Top Console Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE6E3] bg-white px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#102C3A] text-white">
            <Activity className="h-4 w-4 text-[#EAF4F2]" strokeWidth={1.75} />
          </span>
          <span className="font-heading text-[14px] font-semibold text-[#102C3A]">
            MediVoice Console
          </span>
        </div>

        <div className="flex items-center gap-2.5 rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-[#167C80]" />
          <span className="text-[12px] font-medium text-[#102C3A]">
            Active Voice Check
          </span>
          <span className="text-[12px] font-semibold text-[#53636C] tabular-nums">
            01:42
          </span>
          <span className="rounded-full bg-[#167C80] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Live Session
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E3] bg-white px-2.5 py-1 text-[12px] font-medium text-[#53636C]">
            <Globe className="h-3.5 w-3.5 text-[#167C80]" strokeWidth={1.75} />
            English
          </span>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAF4F2] text-[11px] font-bold text-[#004F52] border border-[#DCE6E3]">
              MP
            </span>
            <div className="hidden sm:block leading-tight">
              <div className="text-[12px] font-semibold text-[#102C3A]">
                Maya Patel
              </div>
              <div className="text-[11px] text-[#53636C]">Member</div>
            </div>
          </div>
        </div>
      </div>

      {/* Console Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[60px_1fr] bg-[#F7F9F8]">
        {/* Mini Console Icon Rail */}
        <aside
          aria-label="Console navigation"
          className="flex lg:flex-col items-center justify-center lg:justify-start gap-2 border-b lg:border-b-0 lg:border-r border-[#DCE6E3] bg-white p-2.5 lg:py-4"
        >
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => setActiveTab(item.id)}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-150 ${
                  active
                    ? "bg-[#102C3A] text-white"
                    : "text-[#53636C] hover:bg-[#EAF4F2] hover:text-[#102C3A]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </button>
            );
          })}
        </aside>

        {/* 3-Column Console Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 sm:p-5">
          {/* Column 1: Multimodal Intake */}
          <div
            className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors duration-150 ${
              activeTab === "voice"
                ? "border-[#167C80]"
                : "border-[#DCE6E3]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-[15px] font-semibold text-[#102C3A]">
                  Multimodal Intake
                </h2>
                <Maximize2
                  className="h-3.5 w-3.5 text-[#53636C]"
                  strokeWidth={1.75}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#102C3A]">
                    <Mic
                      className="h-3.5 w-3.5 text-[#167C80]"
                      strokeWidth={1.75}
                    />
                    Voice Note
                  </div>
                  <div className="mt-1 text-[11px] text-[#53636C] tabular-nums">
                    01:42 recorded
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#102C3A]">
                    <Camera
                      className="h-3.5 w-3.5 text-[#167C80]"
                      strokeWidth={1.75}
                    />
                    Image Check
                  </div>
                  <div className="mt-1 text-[11px] text-[#53636C]">
                    1 photo attached
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#102C3A]">
                    <Sparkles
                      className="h-3.5 w-3.5 text-[#167C80]"
                      strokeWidth={1.75}
                    />
                    Follow-Up
                  </div>
                  <div className="mt-1 text-[11px] text-[#53636C]">
                    3 questions
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#102C3A]">
                    <FileText
                      className="h-3.5 w-3.5 text-[#167C80]"
                      strokeWidth={1.75}
                    />
                    Care Guide
                  </div>
                  <div className="mt-1 text-[11px] text-[#167C80] font-medium">
                    Ready to review
                  </div>
                </div>
              </div>
            </div>

            {/* Voice Activity Card */}
            <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#102C3A]">
                  <Volume2
                    className="h-3.5 w-3.5 text-[#167C80]"
                    strokeWidth={1.75}
                  />
                  Voice Activity
                </div>
                <button
                  type="button"
                  onClick={() => setIsListening((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isListening ? "bg-[#167C80]" : "bg-[#53636C]"
                    }`}
                  />
                  {isListening ? "Listening" : "Paused"}
                </button>
              </div>

              <div
                className="flex h-12 items-center justify-center gap-1 mb-3"
                aria-hidden="true"
              >
                {WAVEFORM_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${isListening ? height : 10}px` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      idx % 3 === 0 ? "bg-[#102C3A]" : "bg-[#167C80]"
                    }`}
                  />
                ))}
              </div>

              <p className="text-[12px] leading-[18px] text-[#53636C] italic">
                &ldquo;I&apos;ve had a dry cough and mild chest tightness since
                Tuesday morning.&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Visual Check */}
          <div
            className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors duration-150 ${
              activeTab === "visual"
                ? "border-[#167C80]"
                : "border-[#DCE6E3]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-[15px] font-semibold text-[#102C3A]">
                  Visual Check
                </h2>
                <div className="flex items-center gap-1.5 text-[#53636C]">
                  <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Clinical Airway / Lung Vector Visual */}
              <div className="relative flex flex-col items-center justify-center rounded-xl border border-[#DCE6E3] bg-[#EAF4F2]/65 p-4 mb-3 min-h-[188px]">
                <svg
                  viewBox="0 0 180 140"
                  className="h-32 w-40"
                  fill="none"
                  aria-label="Clinical airway schematic"
                >
                  <rect
                    x="10"
                    y="10"
                    width="160"
                    height="120"
                    rx="12"
                    fill="#FFFFFF"
                    stroke="#DCE6E3"
                  />
                  {/* Trachea */}
                  <path
                    d="M90 24v34"
                    stroke="#102C3A"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M90 56l-18 14M90 56l18 14"
                    stroke="#102C3A"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  {/* Left Lung */}
                  <path
                    d="M80 48c-18 2-32 18-32 42 0 14 8 22 20 22 10 0 14-8 14-20V60c0-7-1-12-2-12z"
                    fill="#EAF4F2"
                    stroke="#167C80"
                    strokeWidth="2"
                  />
                  {/* Right Lung */}
                  <path
                    d="M100 48c18 2 32 18 32 42 0 14-8 22-20 22-10 0-14-8-14-20V60c0-7 1-12 2-12z"
                    fill="#EAF4F2"
                    stroke="#167C80"
                    strokeWidth="2"
                  />
                  {/* Focus marker */}
                  <circle
                    cx="112"
                    cy="76"
                    r="11"
                    fill="#D69A48"
                    fillOpacity="0.18"
                    stroke="#D69A48"
                    strokeWidth="1.75"
                  />
                  <circle cx="112" cy="76" r="3.5" fill="#D69A48" />
                </svg>

                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE6E3] px-2.5 py-1 text-[11px] font-semibold text-[#004F52]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#167C80]"
                    strokeWidth={1.75}
                  />
                  Context Synthesized
                </span>
              </div>
            </div>

            {/* Follow-up Callout */}
            <div className="rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#004F52] mb-1">
                Follow-Up
              </div>
              <p className="text-[12.5px] leading-[19px] font-medium text-[#102C3A]">
                Have you noticed shortness of breath during light activity, or
                any fever?
              </p>
            </div>
          </div>

          {/* Column 3: Session Context */}
          <div
            className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors duration-150 ${
              activeTab === "history" || activeTab === "privacy"
                ? "border-[#167C80]"
                : "border-[#DCE6E3]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-[15px] font-semibold text-[#102C3A]">
                  Session Context
                </h2>
                <Clock className="h-3.5 w-3.5 text-[#53636C]" strokeWidth={1.75} />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5 mb-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#53636C]">
                    Modality
                  </div>
                  <div className="mt-0.5 text-[12px] font-semibold text-[#102C3A]">
                    Voice + Image
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#53636C]">
                    Onset
                  </div>
                  <div className="mt-0.5 text-[12px] font-semibold text-[#102C3A] tabular-nums">
                    3 Days
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#53636C]">
                    Focus
                  </div>
                  <div className="mt-0.5 text-[12px] font-semibold text-[#167C80]">
                    Respiratory
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C] mb-1.5">
                  Reported Observations
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-1 text-[11px] font-medium text-[#102C3A]">
                    Dry Cough
                  </span>
                  <span className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-1 text-[11px] font-medium text-[#102C3A]">
                    Mild Tightness
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-2.5 mb-3">
                <div className="text-[11px] font-semibold text-[#102C3A] mb-2">
                  Skin Photo Attached
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="h-11 w-14 shrink-0 rounded-lg border border-[#DCE6E3] bg-[#FFEEDD] flex items-center justify-center">
                    <span className="h-5 w-5 rounded-full bg-[#D69A48]/40 border border-[#D69A48]" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-semibold text-[#102C3A]">
                      forearm_check.jpg
                    </div>
                    <div className="text-[11px] text-[#53636C]">
                      Daylight photo • Reviewed
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="rounded-lg bg-[#EAF4F2]/70 px-3 py-2 text-[11px] leading-[16px] text-[#004F52]">
              Informational guidance only. Consult a qualified clinician for
              medical diagnosis or urgent symptoms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
