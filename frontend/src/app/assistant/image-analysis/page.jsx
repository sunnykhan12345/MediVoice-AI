"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Mic,
  Stethoscope,
  Trash2,
  Upload,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { clinicalService } from "@/services/clinicalService";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
  "image/avif",
]);

const DEFAULT_OBSERVATIONS = {
  surface: "Mild localized dryness",
  appearance: "Faint redness, no blistering",
  borders: "Soft, non-raised edges",
  contextLabel: "Voice Context",
  contextValue: "Itchy after showering",
  followUp:
    "Does the patch feel warm to the touch, or has it changed in size over the last 48 hours?",
};

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "1.4 MB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDateLabel(dateValue) {
  if (!dateValue) return "Dec 5, 2026";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Today";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLightingLabel(lighting) {
  switch (lighting) {
    case "daylight":
      return "Daylight";
    case "indoor":
      return "Indoor";
    case "low_light":
      return "Low Light";
    default:
      return "Daylight Quality: Good";
  }
}

export default function VisualCheckPage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [viewMode, setViewMode] = useState("photo");
  const [recentChecks, setRecentChecks] = useState([]);
  const [activeCheck, setActiveCheck] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [analysisStatus, setAnalysisStatus] = useState("");
  const [suggestedFollowUp, setSuggestedFollowUp] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [bodyArea, setBodyArea] = useState("Skin / General");
  const [lightingQuality, setLightingQuality] = useState("daylight");
  const [notes, setNotes] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  const replacePreviewUrl = useCallback((nextUrl) => {
    if (previewUrlRef.current && previewUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current && previewUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const loadCheckImage = useCallback(
    async (checkId, isCancelled = () => false) => {
      try {
        const blob = await clinicalService.visualChecks.downloadImageBlob(checkId);
        if (isCancelled()) return;
        const objectUrl = URL.createObjectURL(blob);
        replacePreviewUrl(objectUrl);
      } catch {
        // Keep current state if encrypted image cannot be fetched
      }
    },
    [replacePreviewUrl]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const areaParam = params.get("area");
    const noteParam = params.get("note");
    if (areaParam || noteParam) {
      Promise.resolve().then(() => {
        if (areaParam) setBodyArea(areaParam);
        if (noteParam) setNotes(noteParam);
      });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setRecentChecks([]);
        setActiveCheck(null);
        setAnalysisStatus("");
        setSuggestedFollowUp("");
        replacePreviewUrl("");
      });
      return () => {
        cancelled = true;
      };
    }

    clinicalService.visualChecks
      .list()
      .then(async (res) => {
        if (cancelled) return;
        const items = res.items || [];
        setRecentChecks(items);
        if (items[0]) {
          const first = items[0];
          setActiveCheck(first);
          setAnalysisStatus(
            first.status === "analyzed"
              ? "Encrypted in Vault & Analyzed"
              : "Encrypted in Vault"
          );
          await loadCheckImage(first._id, () => cancelled);
        } else {
          setActiveCheck(null);
          setAnalysisStatus("");
          replacePreviewUrl("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecentChecks([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, activeProfileId, loadCheckImage, replacePreviewUrl]);

  const selectVisualCheck = async (item) => {
    setActiveCheck(item);
    setViewMode("photo");
    setUploadError("");
    setAnalysisStatus(
      item.status === "analyzed"
        ? "Encrypted in Vault & Analyzed"
        : "Encrypted in Vault"
    );
    await loadCheckImage(item._id);
  };

  const handleDeleteCheck = async (e, id) => {
    e.stopPropagation();
    if (deletingId === id) return;
    setDeletingId(id);
    try {
      await clinicalService.visualChecks.remove(id);
      const remaining = recentChecks.filter((item) => item._id !== id);
      setRecentChecks(remaining);
      if (activeCheck?._id === id) {
        if (remaining[0]) {
          await selectVisualCheck(remaining[0]);
        } else {
          setActiveCheck(null);
          setAnalysisStatus("");
          setSuggestedFollowUp("");
          replacePreviewUrl("");
        }
      }
    } catch (err) {
      setUploadError(err?.message || "Unable to delete visual check.");
    } finally {
      setDeletingId(null);
    }
  };

  const processSelectedFile = async (file) => {
    if (!file) return;

    const mimeType = (file.type || "").toLowerCase();
    const hasAllowedExt = /\.(jpe?g|png|webp|heic|heif|gif|avif)$/i.test(
      file.name || ""
    );
    if (
      (mimeType && !ALLOWED_MIME_TYPES.has(mimeType)) ||
      (!mimeType && !hasAllowedExt)
    ) {
      setUploadError(
        "Unsupported file type. Please upload a JPG, PNG, WEBP, HEIC, GIF, or AVIF image."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("Image exceeds the 10 MB upload limit.");
      return;
    }

    setUploadError("");
    setViewMode("photo");
    const localObjectUrl = URL.createObjectURL(file);
    replacePreviewUrl(localObjectUrl);

    if (!isAuthenticated) {
      setActiveCheck({
        _id: `local-${Date.now()}`,
        title: file.name,
        originalName: file.name,
        sizeBytes: file.size,
        bodyArea,
        lightingQuality,
        createdAt: new Date().toISOString(),
        isLocalPreview: true,
        observations: {
          surface: "Local photo loaded for preview",
          appearance: "Sign in to run AI visual check & encrypted Vault storage",
          borders: "Pending Vault analysis",
          notes: notes || "",
        },
      });
      setAnalysisStatus("Local Preview Only");
      return;
    }

    setUploading(true);
    setAnalysisStatus("Encrypting & analyzing...");

    try {
      const uploaded = await clinicalService.visualChecks.upload(file, {
        title: file.name,
        bodyArea,
        lightingQuality,
        notes,
      });

      const analyzed = await clinicalService.visualChecks.analyze({
        visualCheckId: uploaded.item._id,
        title: file.name,
        bodyArea,
        lightingQuality,
        notes: notes.trim(),
      });

      const mergedItem = {
        ...uploaded.item,
        bodyArea: analyzed.observations?.bodyArea || uploaded.item.bodyArea,
        status: analyzed.status || "analyzed",
        observations: analyzed.observations || uploaded.item.observations,
        clinicalFlags:
          analyzed.observations?.clinicalFlags ||
          uploaded.item.clinicalFlags ||
          [],
      };

      setActiveCheck(mergedItem);
      setRecentChecks((prev) => [
        mergedItem,
        ...prev.filter((item) => item._id !== mergedItem._id),
      ]);
      setSuggestedFollowUp(analyzed.recommendedQuestions?.[0] || "");
      setAnalysisStatus("Encrypted in Vault & Analyzed");
    } catch (err) {
      setAnalysisStatus("");
      setUploadError(
        err?.message || "Failed to upload and analyze photo. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    await processSelectedFile(file);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    await processSelectedFile(file);
  };

  const isEmptyAuthenticated = isAuthenticated && !activeCheck && !previewUrl;

  const displayFileName =
    activeCheck?.originalName ||
    activeCheck?.title ||
    (isEmptyAuthenticated ? "No photo uploaded yet" : "forearm_check.jpg");
  const displayDate = activeCheck
    ? formatDateLabel(activeCheck.createdAt)
    : isEmptyAuthenticated
      ? "Ready for upload"
      : "Dec 5, 2026";
  const displayLighting = activeCheck
    ? formatLightingLabel(activeCheck.lightingQuality)
    : isEmptyAuthenticated
      ? formatLightingLabel(lightingQuality)
      : "Daylight Quality: Good";
  const displaySize = activeCheck
    ? formatFileSize(activeCheck.sizeBytes)
    : isEmptyAuthenticated
      ? "Up to 10 MB"
      : "1.4 MB";

  const hasSavedObservations = Boolean(
    activeCheck?.observations?.surface ||
      activeCheck?.observations?.appearance ||
      activeCheck?.observations?.borders
  );

  const surfaceText = hasSavedObservations
    ? activeCheck.observations.surface || "Localized observation recorded"
    : isEmptyAuthenticated
      ? "Pending photo upload"
      : DEFAULT_OBSERVATIONS.surface;
  const appearanceText = hasSavedObservations
    ? activeCheck.observations.appearance || "Recorded in visual check"
    : isEmptyAuthenticated
      ? "Upload a JPG, PNG, WEBP, or HEIC photo"
      : DEFAULT_OBSERVATIONS.appearance;
  const bordersText = hasSavedObservations
    ? activeCheck.observations.borders || "Recorded in visual check"
    : isEmptyAuthenticated
      ? "Awaiting visual check"
      : DEFAULT_OBSERVATIONS.borders;
  const contextLabel =
    hasSavedObservations || isEmptyAuthenticated
      ? "Body Area"
      : DEFAULT_OBSERVATIONS.contextLabel;
  const contextValue =
    hasSavedObservations || isEmptyAuthenticated
      ? activeCheck?.bodyArea || bodyArea
      : DEFAULT_OBSERVATIONS.contextValue;
  const followUpText =
    suggestedFollowUp ||
    (hasSavedObservations && activeCheck?.observations?.notes) ||
    (isEmptyAuthenticated
      ? "Upload a clear photo in natural daylight to generate observations and clinician follow-up questions."
      : DEFAULT_OBSERVATIONS.followUp);

  return (
    <AppShell
      title="Visual Check"
      subtitle="Upload & review symptom photos"
      primaryAction={
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <Upload className="h-4 w-4" strokeWidth={1.75} />
          )}
          <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
        </button>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/gif,image/avif,image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {uploadError ? (
        <div
          role="alert"
          className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-[#C84B31]/30 bg-[#FEF2F0] px-4 py-3 text-[13.5px] text-[#8F2D19]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadError("")}
            className="text-[12px] font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {!isAuthenticated && activeCheck?.isLocalPreview ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D69A48]/40 bg-[#FFF8EB] px-4 py-3 text-[13px] text-[#7A5218]">
          <span>
            Previewing locally. Sign in to encrypt this photo in your private
            Vault and run AI visual analysis.
          </span>
          <Link
            href="/login"
            className="rounded-lg bg-[#167C80] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#004F52]"
          >
            Sign In
          </Link>
        </div>
      ) : null}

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
                  {previewUrl
                    ? "Uploaded Photo"
                    : isEmptyAuthenticated
                      ? "Symptom Photo"
                      : "Forearm Photo"}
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
              previewUrl ? (
                <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] sm:h-[340px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={displayFileName}
                    className="h-full w-full object-contain"
                  />
                  {uploading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#102C3A]/45 text-white backdrop-blur-[1px]">
                      <Loader2 className="h-7 w-7 animate-spin" strokeWidth={1.75} />
                      <span className="text-[13px] font-semibold">
                        Encrypting &amp; analyzing photo...
                      </span>
                    </div>
                  ) : null}
                  <span className="absolute bottom-3 left-3 rounded-full border border-[#DCE6E3] bg-white/95 px-3 py-1 text-[12px] font-semibold text-[#102C3A] shadow-xs">
                    {activeCheck?.bodyArea || bodyArea} &bull;{" "}
                    {formatLightingLabel(
                      activeCheck?.lightingQuality || lightingQuality
                    )}
                  </span>
                </div>
              ) : isEmptyAuthenticated ? (
                <div className="flex h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE6E3] bg-[#F7F9F8] p-6 text-center sm:h-[340px]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F2] text-[#167C80]">
                    <Camera className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-3 font-heading text-[16px] font-semibold text-[#102C3A]">
                    No symptom photo uploaded yet
                  </h3>
                  <p className="mt-1 max-w-sm text-[13px] text-[#53636C]">
                    Click Upload Photo or choose a file below to encrypt your photo in the Vault and run visual analysis.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
                  >
                    <Upload className="h-4 w-4" strokeWidth={1.75} />
                    <span>Upload Photo</span>
                  </button>
                </div>
              ) : (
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
              )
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
                {displayFileName}
              </span>
              <span>
                {displayDate} &bull; {displayLighting} &bull; {displaySize}
              </span>
            </div>
          </section>

          <section
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border p-5 transition-colors duration-150 ${
              isDragging
                ? "border-[#167C80] bg-[#EAF4F2]/60"
                : "border-[#DCE6E3] bg-white"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                  <Camera className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                    Add a follow-up photo
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#53636C]">
                    Drag &amp; drop or choose a file. Supports JPG, PNG, WEBP,
                    or HEIC up to 10 MB.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? "Uploading..." : "Choose File"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#DCE6E3] pt-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="vc-body-area"
                  className="mb-1 block text-[11.5px] font-semibold text-[#53636C]"
                >
                  Body Area
                </label>
                <input
                  id="vc-body-area"
                  type="text"
                  value={bodyArea}
                  onChange={(e) => setBodyArea(e.target.value)}
                  placeholder="e.g. Left Forearm"
                  className="w-full rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1.5 text-[13px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vc-lighting"
                  className="mb-1 block text-[11.5px] font-semibold text-[#53636C]"
                >
                  Lighting
                </label>
                <select
                  id="vc-lighting"
                  value={lightingQuality}
                  onChange={(e) => setLightingQuality(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1.5 text-[13px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
                >
                  <option value="daylight">Daylight</option>
                  <option value="indoor">Indoor</option>
                  <option value="low_light">Low Light</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="vc-notes"
                  className="mb-1 block text-[11.5px] font-semibold text-[#53636C]"
                >
                  Context Note (optional)
                </label>
                <input
                  id="vc-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Itchy after new soap"
                  className="w-full rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1.5 text-[13px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>

          {recentChecks.length > 0 ? (
            <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                  Saved Visual Checks ({recentChecks.length})
                </h3>
                <span className="text-[12px] text-[#53636C]">
                  AES-256-GCM Encrypted
                </span>
              </div>
              <div className="space-y-2">
                {recentChecks.map((item) => {
                  const selected = activeCheck?._id === item._id;
                  return (
                    <div
                      key={item._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => selectVisualCheck(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectVisualCheck(item);
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                        selected
                          ? "border-[#167C80] bg-[#EAF4F2]/50"
                          : "border-[#DCE6E3] bg-[#F7F9F8] hover:bg-white"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold text-[#102C3A]">
                          {item.originalName || item.title}
                        </div>
                        <div className="text-[12px] text-[#53636C]">
                          {item.bodyArea || "Skin / General"} &bull;{" "}
                          {formatDateLabel(item.createdAt)} &bull;{" "}
                          {formatFileSize(item.sizeBytes)}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52] border border-[#DCE6E3]">
                          {item.status === "analyzed" ? "Analyzed" : "Uploaded"}
                        </span>
                        <button
                          type="button"
                          disabled={deletingId === item._id}
                          onClick={(e) => handleDeleteCheck(e, item._id)}
                          aria-label={`Delete ${item.originalName || item.title}`}
                          className="rounded-md p-1.5 text-[#53636C] hover:bg-white hover:text-[#C84B31] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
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
              <div className="flex items-start justify-between gap-3 border-b border-[#DCE6E3] pb-2.5">
                <dt className="shrink-0 text-[#53636C]">Surface</dt>
                <dd className="text-right font-semibold text-[#102C3A]">
                  {surfaceText}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-[#DCE6E3] pb-2.5">
                <dt className="shrink-0 text-[#53636C]">Appearance</dt>
                <dd className="text-right font-semibold text-[#102C3A]">
                  {appearanceText}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-[#DCE6E3] pb-2.5">
                <dt className="shrink-0 text-[#53636C]">Borders</dt>
                <dd className="text-right font-semibold text-[#102C3A]">
                  {bordersText}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-[#53636C]">{contextLabel}</dt>
                <dd className="text-right font-semibold text-[#167C80]">
                  {contextValue}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#004F52]">
                SUGGESTED FOLLOW-UP
              </div>
              <p className="mt-1 text-[13px] leading-[19px] text-[#102C3A]">
                {followUpText}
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
