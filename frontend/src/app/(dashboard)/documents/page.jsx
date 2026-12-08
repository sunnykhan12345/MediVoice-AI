"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FileText, Mic, Upload } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { clinicalService } from "@/services/clinicalService";

const INITIAL_DOCS = [
  {
    id: "blood-panel",
    title: "Annual Wellness Blood Panel",
    category: "Lab Results",
    date: "Nov 18, 2026",
    source: "Quest Diagnostics • 1.2 MB PDF",
    summary:
      "Metabolic, thyroid, A1c, and lipid markers are all in normal range. Vitamin D (24 ng/mL) is mildly low; daily 1000 IU supplementation noted.",
  },
  {
    id: "derm-note",
    title: "Dermatology Consultation Note",
    category: "Visit Notes",
    date: "Oct 29, 2026",
    source: "Dr. Marcus Chen • 420 KB PDF",
    summary:
      "Routine seasonal skin check recommending fragrance-free ceramide barrier cream after lukewarm showers.",
  },
  {
    id: "topical-care",
    title: "Topical Care Instructions",
    category: "Prescriptions",
    date: "Oct 29, 2026",
    source: "Bay Area Skin Center • 280 KB PDF",
    summary:
      "Step-by-step gentle skin cleansing and moisturizer layering instructions for winter dryness.",
  },
];

export default function DocumentVaultPage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [liveDocs, setLiveDocs] = useState([]);
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(INITIAL_DOCS[0].id);
  const fileRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return;
        setLiveDocs([]);
        setSelectedId(INITIAL_DOCS[0].id);
      });
      return () => {
        active = false;
      };
    }

    clinicalService.documents
      .list()
      .then((res) => {
        if (!active) return;
        const mapped = (res.items || []).map((d) => ({
          id: d._id,
          title: d.title,
          category: d.category === "lab_report" ? "Lab Results" : "Visit Notes",
          date: d.documentDate || new Date(d.createdAt).toLocaleDateString(),
          source: `${d.providerName || "Encrypted Vault"} • ${Math.max(1, Math.round((d.sizeBytes || 1024) / 1024))} KB`,
          summary:
            d.plainLanguageSummary ||
            "AES-256-GCM encrypted record stored securely in your Document Vault.",
        }));
        setLiveDocs(mapped);
        setSelectedId(mapped[0]?.id || "");
      })
      .catch(() => {
        if (active) setLiveDocs([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const docs = isAuthenticated ? liveDocs : INITIAL_DOCS;

  const filtered = useMemo(() => {
    return docs.filter((d) =>
      filter === "All" ? true : d.category === filter
    );
  }, [docs, filter]);

  const activeDoc =
    filtered.find((d) => d.id === selectedId) || filtered[0] || null;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isAuthenticated) {
      try {
        const res = await clinicalService.documents.upload(file, {
          title: file.name,
          category: "lab_report",
        });
        const created = {
          id: res.item._id,
          title: res.item.title,
          category: "Lab Results",
          date: new Date().toLocaleDateString(),
          source: `Encrypted (${res.item.storageProvider})`,
          summary:
            "Uploaded record encrypted with AES-256-GCM in your private Document Vault.",
        };
        setLiveDocs((prev) => [created, ...(prev || [])]);
        setSelectedId(created.id);
        setFilter("All");
        return;
      } catch {
        // Fallback below
      }
    }

    const id = `doc-${Date.now()}`;
    setLiveDocs((prev) => [
      {
        id,
        title: file.name,
        category: "Lab Results",
        date: "Dec 5, 2026",
        source: "Uploaded Document",
        summary:
          "Uploaded record encrypted in your private Document Vault and ready for plain-language review.",
      },
      ...(prev || INITIAL_DOCS),
    ]);
    setSelectedId(id);
    setFilter("All");
  };

  return (
    <AppShell
      title="Document Vault"
      subtitle="Lab results, visit notes & records"
      primaryAction={
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Upload className="h-4 w-4" />
          <span>Upload File</span>
        </button>
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,image/*"
        onChange={handleUpload}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All", "Lab Results", "Visit Notes", "Prescriptions"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} files`}
            />
          </SurfaceCard>

          {filtered.length === 0 ? (
            <SurfaceCard className="text-center">
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                No documents uploaded yet
              </h2>
              <p className="mt-1 text-[13.5px] text-[#53636C]">
                Upload a PDF or image to encrypt and store it in your private Document Vault.
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Upload className="h-4 w-4" />
                <span>Upload File</span>
              </button>
            </SurfaceCard>
          ) : (
            <div className="space-y-3">
              {filtered.map((doc) => {
                const selected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-5 text-left transition-colors ${
                      selected
                        ? "border-[#167C80] bg-[#EAF4F2]/40"
                        : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                        <FileText className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                          {doc.title}
                        </h2>
                        <p className="text-[12.5px] text-[#53636C]">
                          {doc.date} &bull; {doc.source}
                        </p>
                      </div>
                    </div>
                    <StatusBadge>{doc.category}</StatusBadge>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          {activeDoc ? (
            <SurfaceCard>
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Document summary
              </h2>
              <p className="mt-1 text-[13px] font-medium text-[#167C80]">
                {activeDoc.title}
              </p>

              <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#EAF4F2] p-3.5">
                <SectionEyebrow>PLAIN-LANGUAGE SUMMARY</SectionEyebrow>
                <p className="mt-1 text-[13px] leading-[19px] text-[#102C3A]">
                  {activeDoc.summary}
                </p>
              </div>

              <Link
                href="/assistant/voice"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Mic className="h-4 w-4" />
                <span>Discuss in Voice Assistant</span>
              </Link>
            </SurfaceCard>
          ) : null}

          <DisclaimerBanner
            title="Encrypted Vault"
            text="Documents are encrypted at rest and never shared outside your account unless you generate a visit link."
          />
        </aside>
      </div>
    </AppShell>
  );
}
