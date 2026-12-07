"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Mic,
  Stethoscope,
  Upload,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/context/AuthContext";
import { clinicalService } from "@/services/clinicalService";

export default function VisualCheckPage() {
  const { isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState("photo");
  const [fileName, setFileName] = useState("forearm_check.jpg");
  const [analysisStatus, setAnalysisStatus] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    clinicalService.visualChecks
      .list()
      .then((res) => {
        if (res.items?.[0]) {
          setFileName(res.items[0].originalName || res.items[0].title);
        }
      })
      .catch(() => null);
  }, [isAuthenticated]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setViewMode("photo");

    if (!isAuthenticated) return;
    setAnalysisStatus("Encrypting & analyzing...");
    try {
      const uploaded = await clinicalService.visualChecks.upload(file, {
        title: file.name,
        bodyArea: "Skin / General",
        lightingQuality: "daylight",
      });
      await clinicalService.visualChecks.analyze({
        visualCheckId: uploaded.item._id,
        notes: "Uploaded via MediVoice Visual Check",
      });
      setAnalysisStatus("Encrypted in Vault & Analyzed");
    } catch {
      setAnalysisStatus("");
    }
  };

  return (
    <AppShell
      title="Visual Check"
      subtitle="Upload & review symptom photos"
      primaryAction={
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
        >
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          <span>Upload Photo</span>
        </button>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Visual Inspection
                {analysisStatus ? (
                  <span className="ml-2 rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52]">
                    {analysisStatus}
                  </span>
                ) : null}
              </h2>

              <div className="inline-flex rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("photo")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-150 ${
                    viewMode === "photo"
                      ? "bg-white text-[#102C3A] shadow-xs"
                      : "text-[#53636C] hover:text-[#102C3A]"
                  }`}
                >
                  Forearm Photo
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("airway")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-150 ${
                    viewMode === "airway"
                      ? "bg-white text-[#102C3A] shadow-xs"
                      : "text-[#53636C] hover:text-[#102C3A]"
                  }`}
                >
                  3D Airway View
                </button>
              </div>
            </div>

            {viewMode === "photo" ? (
              <div className="relative flex h-[300px] flex-col items-center justify-center overflow-hidden rounded-xl border border-[#DCE6E3] bg-gradient-to-br from-[#F3E2D2] via-[#EBD2BD] to-[#E2C2A8] sm:h-[340px]">
                <div className="relative flex flex-col items-center">
                  <div className="flex h-24 w-64 items-center justify-center rounded-full border border-[#C59876]/60 bg-[#D9B193]/60">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-[#D69A48] bg-[#D69A48]/30">
                      <span className="h-3 w-3 rounded-full bg-[#D69A48]/70" />
                    </div>
                  </div>
                  <span className="mt-3 rounded-full border border-[#DCE6E3] bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#102C3A]">
                    Localized Dry Patch &bull; Daylight Reference
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex h-[300px] flex-col items-center justify-center rounded-xl border border-[#DCE6E3] bg-[#EAF4F2]/60 p-6 sm:h-[340px]">
                <svg
                  viewBox="0 0 200 150"
                  className="h-44 w-56"
                  fill="none"
                  aria-label="3D airway inspection view"
                >
                  <rect
                    x="10"
                    y="10"
                    width="180"
                    height="130"
                    rx="14"
                    fill="#FFFFFF"
                    stroke="#DCE6E3"
                  />
                  <path
                    d="M100 26v36"
                    stroke="#102C3A"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M100 60l-20 15M100 60l20 15"
                    stroke="#102C3A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M88 52c-20 2-36 20-36 45 0 15 9 24 22 24 11 0 16-9 16-22V65c0-8-1-13-2-13z"
                    fill="#EAF4F2"
                    stroke="#167C80"
                    strokeWidth="2"
                  />
                  <path
                    d="M112 52c20 2 36 20 36 45 0 15-9 24-22 24-11 0-16-9-16-22V65c0-8 1-13 2-13z"
                    fill="#EAF4F2"
                    stroke="#167C80"
                    strokeWidth="2"
                  />
                  <circle
                    cx="100"
                    cy="44"
                    r="10"
                    fill="#167C80"
                    fillOpacity="0.16"
                    stroke="#167C80"
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="mt-2 rounded-full border border-[#DCE6E3] bg-white px-3 py-1 text-[12px] font-semibold text-[#004F52]">
                  Upper Airway &amp; Dry Cough Context Linked
                </span>
              </div>
            )}

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#53636C]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#102C3A]">
                <CheckCircle2
                  className="h-4 w-4 text-[#167C80]"
                  strokeWidth={1.75}
                />
                {fileName}
              </span>
              <span>Dec 5, 2026 &bull; Daylight Quality: Good &bull; 1.4 MB</span>
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                <Camera className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                  Add a follow-up photo
                </h3>
                <p className="mt-0.5 text-[13px] text-[#53636C]">
                  Compare changes over time. Supports JPG or PNG up to 10 MB in
                  natural lighting.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8]"
            >
              Choose File
            </button>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Observations
              </h2>
              <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52]">
                Context Linked
              </span>
            </div>

            <dl className="space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Surface</dt>
                <dd className="font-semibold text-[#102C3A]">
                  Mild localized dryness
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Appearance</dt>
                <dd className="font-semibold text-[#102C3A]">
                  Faint redness, no blistering
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Borders</dt>
                <dd className="font-semibold text-[#102C3A]">
                  Soft, non-raised edges
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#53636C]">Voice Context</dt>
                <dd className="font-semibold text-[#167C80]">
                  Itchy after showering
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#004F52]">
                SUGGESTED FOLLOW-UP
              </div>
              <p className="mt-1 text-[13px] leading-[19px] text-[#102C3A]">
                Does the patch feel warm to the touch, or has it changed in size
                over the last 48 hours?
              </p>
            </div>

            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" strokeWidth={1.75} />
              <span>Discuss in Voice Assistant</span>
            </Link>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-[#EAF4F2] p-5">
            <div className="mb-2 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#167C80]" strokeWidth={1.75} />
              <h2 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                When to Consult a Clinician
              </h2>
            </div>
            <p className="text-[13px] leading-[20px] text-[#004F52]">
              Seek professional medical evaluation if you notice rapid
              spreading, warmth, swelling, blistering, or an accompanying fever.
            </p>
            <p className="mt-2.5 text-[12px] leading-[18px] font-medium text-[#004F52]">
              Visual AI observations are informational only and do not
              constitute a medical diagnosis.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
