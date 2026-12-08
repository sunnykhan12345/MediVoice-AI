"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  ShieldOff,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { API_BASE_URL } from "@/services/apiClient";
import { clinicalService } from "@/services/clinicalService";

const SAMPLE_LINKS = [
  {
    id: "sample-1",
    title: "Sample Primary Care Brief",
    status: "Active",
    views: "Read-only preview",
    url: "https://medivoice.app/v/sample-preview",
    expires: "Sign in to generate live links",
    records: [
      "Visit Summary & Symptom Timeline",
      "Linked Visual Check Photo",
    ],
  },
];

function mapVisitsToLinks(visits) {
  const items = [];
  for (const v of visits) {
    for (const link of v.shareLinks || []) {
      const expired =
        Boolean(link.revokedAt) ||
        (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now());
      items.push({
        id: link._id,
        visitId: v._id,
        token: link.token,
        title: `${link.label || "Clinician Read-Only Brief"} — ${v.title}`,
        status: expired ? "Expired" : "Active",
        views: link.revokedAt ? "Revoked" : "Read-only",
        url: `${API_BASE_URL}/public/shared-visits/${link.token}`,
        expires: link.revokedAt
          ? `Revoked ${new Date(link.revokedAt).toLocaleDateString()}`
          : link.expiresAt
            ? `Expires ${new Date(link.expiresAt).toLocaleDateString()}`
            : "Active",
        records: [
          v.title,
          ...(v.chiefConcern ? [v.chiefConcern.slice(0, 80)] : []),
          ...(v.visualCheckIds?.length ? [`${v.visualCheckIds.length} visual check(s)`] : []),
        ],
      });
    }
  }
  return items.reverse();
}

export default function ShareableVisitLinkPage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [visits, setVisits] = useState([]);
  const [links, setLinks] = useState(SAMPLE_LINKS);
  const [filter, setFilter] = useState("All Links");
  const [selectedId, setSelectedId] = useState(SAMPLE_LINKS[0].id);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return;
        setVisits([]);
        setLinks(SAMPLE_LINKS);
        setSelectedId(SAMPLE_LINKS[0].id);
      });
      return () => {
        active = false;
      };
    }

    clinicalService.visits
      .list()
      .then((res) => {
        if (!active) return;
        const visitList = res.items || [];
        setVisits(visitList);
        const mapped = mapVisitsToLinks(visitList);
        setLinks(mapped);
        setSelectedId(mapped[0]?.id || "");
      })
      .catch((err) => {
        if (active) setErrorMsg(err?.message || "Failed to load shared visit links.");
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const filtered = useMemo(() => {
    return links.filter((l) =>
      filter === "All Links" ? true : l.status === filter
    );
  }, [links, filter]);

  const activeLink =
    filtered.find((l) => l.id === selectedId) || filtered[0] || null;

  const handleCreateNew = async () => {
    setErrorMsg("");
    if (!isAuthenticated) {
      const id = `link-${Date.now()}`;
      const created = {
        id,
        title: "Sample Share Link (Sign in for live URL)",
        status: "Active",
        views: "Preview",
        url: `https://medivoice.app/v/preview-${id.slice(-4)}`,
        expires: "Preview only",
        records: ["Latest Visit Summary"],
      };
      setLinks((prev) => [created, ...prev]);
      setSelectedId(id);
      setFilter("All Links");
      return;
    }

    setCreating(true);
    try {
      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : new URLSearchParams();
      const requestedVisitId = params.get("visitId");
      let targetVisit =
        visits.find((v) => v._id === requestedVisitId) || visits[0] || null;

      if (!targetVisit) {
        const createdVisit = await clinicalService.visits.create({
          title: "Clinician Pre-Visit Brief",
          visitDate: new Date().toISOString().slice(0, 10),
          chiefConcern: "Shared MediVoice symptom & visual summary",
          aiTakeaways: ["Prepared for read-only clinician review."],
        });
        targetVisit = createdVisit.item;
        setVisits((prev) => [targetVisit, ...prev]);
      }

      const res = await clinicalService.visits.createShareLink(targetVisit._id, {
        label: "Clinician Read-Only Brief",
        expiresInHours: 72,
      });

      const refreshed = await clinicalService.visits.list();
      const visitList = refreshed.items || [];
      setVisits(visitList);
      const mapped = mapVisitsToLinks(visitList);
      setLinks(mapped);
      setSelectedId(res.shareLink?._id || mapped[0]?.id || "");
      setFilter("All Links");
    } catch (err) {
      setErrorMsg(err?.message || "Could not create shareable link.");
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (linkItem) => {
    setErrorMsg("");
    if (!isAuthenticated || !linkItem.visitId) {
      setLinks((prev) =>
        prev.map((l) =>
          l.id === linkItem.id
            ? { ...l, status: "Expired", expires: "Revoked today" }
            : l
        )
      );
      return;
    }

    try {
      await clinicalService.visits.revokeShareLink(linkItem.visitId, linkItem.id);
      const refreshed = await clinicalService.visits.list();
      const visitList = refreshed.items || [];
      setVisits(visitList);
      setLinks(mapVisitsToLinks(visitList));
    } catch (err) {
      setErrorMsg(err?.message || "Failed to revoke share link.");
    }
  };

  const handleCopy = async (url) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell
      title="Shareable Visit Link"
      subtitle="Time-limited links for clinician visits"
      primaryAction={
        <button
          type="button"
          disabled={creating}
          onClick={handleCreateNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52] disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          <span>{creating ? "Creating..." : "New Share Link"}</span>
        </button>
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
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Links", "Active", "Expired"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} links`}
            />
          </SurfaceCard>

          {filtered.length === 0 ? (
            <SurfaceCard className="text-center">
              <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                No share links created yet
              </h2>
              <p className="mt-1 text-[13.5px] text-[#53636C]">
                Click New Share Link to generate an encrypted, revocable read-only link for your clinician.
              </p>
              <button
                type="button"
                disabled={creating}
                onClick={handleCreateNew}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Plus className="h-4 w-4" />
                <span>Create First Share Link</span>
              </button>
            </SurfaceCard>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const selected = activeLink?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-2xl border p-5 text-left transition-colors ${
                      selected
                        ? "border-[#167C80] bg-[#EAF4F2]/40"
                        : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                          <Link2 className="h-4 w-4" />
                        </span>
                        <div>
                          <h2 className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                            {item.title}
                          </h2>
                          <p className="text-[12.5px] text-[#53636C]">
                            {item.expires}
                          </p>
                        </div>
                      </div>
                      <StatusBadge
                        tone={item.status === "Active" ? "mint" : "neutral"}
                      >
                        {item.status}
                      </StatusBadge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          {activeLink ? (
            <SurfaceCard>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                  Visit link details
                </h2>
                <StatusBadge
                  tone={activeLink.status === "Active" ? "mint" : "neutral"}
                >
                  {activeLink.status}
                </StatusBadge>
              </div>

              <div className="mt-3 rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-2 text-[12.5px] font-medium text-[#102C3A] break-all">
                {activeLink.url}
              </div>

              <div className="mt-4">
                <KeyValueList
                  items={[
                    { label: "Status", value: activeLink.expires },
                    { label: "Access", value: activeLink.views, accent: true },
                  ]}
                />
              </div>

              <div className="mt-4">
                <SectionEyebrow>INCLUDED RECORDS</SectionEyebrow>
                <ul className="mt-2 space-y-1.5 text-[13px] text-[#102C3A]">
                  {activeLink.records.map((rec, idx) => (
                    <li key={`${idx}-${rec.slice(0, 12)}`}>&bull; {rec}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(activeLink.url)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Share Link</span>
                    </>
                  )}
                </button>
                {isAuthenticated && activeLink.status === "Active" ? (
                  <a
                    href={activeLink.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open Read-Only Brief</span>
                  </a>
                ) : null}
                {activeLink.status === "Active" ? (
                  <button
                    type="button"
                    onClick={() => handleRevoke(activeLink)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#BA1A1A]/30 bg-white px-4 py-2 text-[13px] font-semibold text-[#BA1A1A] hover:bg-[#BA1A1A]/5"
                  >
                    <ShieldOff className="h-4 w-4" />
                    <span>Revoke Link Now</span>
                  </button>
                ) : null}
              </div>
            </SurfaceCard>
          ) : null}

          <DisclaimerBanner
            title="Read-Only & Revocable"
            text="Shared visit links allow view-only clinical access and expire automatically or immediately upon revocation."
            actionHref="/assistant/summary"
            actionLabel="Open Visit Summary"
          />
        </aside>
      </div>
    </AppShell>
  );
}
