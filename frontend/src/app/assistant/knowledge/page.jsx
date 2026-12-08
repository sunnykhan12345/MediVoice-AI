"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, Mic } from "lucide-react";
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
import { aiService } from "@/services/aiService";

const GUIDES = [
  {
    id: "dry-skin-vs-irritation",
    title: "Dry Skin vs. Irritation",
    category: "Skin Care",
    readTime: "4 min read",
    overview:
      "Plain-language guidance on distinguishing seasonal moisture loss from mild contact irritation, and what details help a dermatologist evaluate skin changes.",
    keyPoints: [
      "Look for soft, flat edges versus raised, warm, or spreading borders.",
      "Hot showers and scented detergents commonly increase winter dryness.",
      "Take follow-up photos in consistent natural daylight 48 hours apart.",
    ],
  },
  {
    id: "morning-cough-patterns",
    title: "Morning Cough Patterns",
    category: "Respiratory",
    readTime: "3 min read",
    overview:
      "Understand why dry indoor air, post-nasal drip, or overnight throat dryness often shows up first thing in the morning.",
    keyPoints: [
      "Note whether coughing eases after warm fluids or humidified air.",
      "Track accompanying signs like fever, wheezing, or shortness of breath.",
      "Keep a 3–7 day log to share clearly with your primary care clinician.",
    ],
  },
  {
    id: "clinician-visit-checklist",
    title: "Clinician Visit Checklist",
    category: "Visit Prep",
    readTime: "5 min read",
    overview:
      "Organize symptom onset, recent photos, medications, and top questions into a concise 1-page pre-appointment brief.",
    keyPoints: [
      "List exact start dates and triggers you noticed.",
      "Include current supplements, creams, and over-the-counter items.",
      "Prioritize 2–3 key questions to cover first during your visit.",
    ],
  },
  {
    id: "reading-skin-labels",
    title: "Reading Skin Labels",
    category: "Skin Care",
    readTime: "3 min read",
    overview:
      "How to spot fragrance-free, ceramide-rich formulations versus masking scents or exfoliating acids when skin feels reactive.",
    keyPoints: [
      "'Unscented' may still contain masking fragrances; look for 'fragrance-free'.",
      "Ceramides, glycerin, and petrolatum help support the outer skin barrier.",
    ],
  },
  {
    id: "humidifier-air-tips",
    title: "Humidifier & Air Tips",
    category: "Respiratory",
    readTime: "4 min read",
    overview:
      "Simple indoor humidity targets (40–50%) and cleaning habits that support comfortable breathing and overnight hydration.",
    keyPoints: [
      "Use distilled water and rinse reservoirs daily to keep mist clean.",
      "Avoid over-humidifying above 55%, which can encourage indoor allergens.",
    ],
  },
  {
    id: "medication-log-basics",
    title: "Medication Log Basics",
    category: "Medication",
    readTime: "3 min read",
    overview:
      "Best practices for tracking daily creams, supplements, and prescriptions alongside symptom changes.",
    keyPoints: [
      "Record exact strength (e.g., 1000 IU or 10 mg) and time of day.",
      "Note any mild reactions right after starting a new product.",
    ],
  },
];

const CATEGORIES = ["All", "Skin Care", "Respiratory", "Visit Prep", "Medication"];

export default function KnowledgeLibraryPage() {
  const { isAuthenticated } = useAuth();
  const [guides, setGuides] = useState(GUIDES);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(GUIDES[0].id);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    aiService
      .listKnowledgeArticles()
      .then((res) => {
        if (!active || !res.articles?.length) return;
        const mapped = res.articles.map((a) => {
          const cleanOverview = (a.summary || a.content || "")
            .replace(/^#+\s+.*$/gm, "")
            .replace(/#+\s*/g, "")
            .replace(/\*\*/g, "")
            .replace(/(^|\s)-\s+/g, "$1")
            .replace(/\s+/g, " ")
            .trim();
          return {
            id: a.id,
            title: a.title,
            category: a.category || "General Health",
            readTime: a.readTime || "3 min read",
            overview: cleanOverview.slice(0, 220),
            keyPoints: (a.content || "")
              .split(/\r?\n/)
              .filter((line) => line.trim().startsWith("- "))
              .map((line) => line.replace(/^-\s+/, "").replace(/\*\*/g, ""))
              .slice(0, 4),
          };
        });
        setGuides(mapped);
        setSelectedId(mapped[0].id);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(guides.map((g) => g.category)))],
    [guides]
  );

  const filtered = useMemo(() => {
    return guides.filter((g) => {
      const catMatch = category === "All" || g.category === category;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.overview.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [guides, category, query]);

  const activeGuide =
    filtered.find((g) => g.id === selectedId) || filtered[0] || guides[0];

  return (
    <AppShell
      title="Knowledge Library"
      subtitle="Plain-language guides & visit prep"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard className="space-y-4">
            <FilterPills
              options={categories}
              value={category}
              onChange={setCategory}
              rightLabel={`${filtered.length} guides available`}
            />
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search health guides"
            />
          </SurfaceCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((guide) => {
              const selected = activeGuide?.id === guide.id;
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedId(guide.id)}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors duration-150 ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge>{guide.category}</StatusBadge>
                      <span className="inline-flex items-center gap-1 text-[11.5px] text-[#53636C]">
                        <Clock className="h-3 w-3" />
                        {guide.readTime}
                      </span>
                    </div>
                    <h2 className="mt-3 font-heading text-[16px] font-semibold text-[#102C3A]">
                      {guide.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-[19px] text-[#53636C]">
                      {guide.overview}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#167C80]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Read summary
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="flex items-center justify-between gap-2">
              <StatusBadge>Clinician-reviewed</StatusBadge>
              <span className="text-[12px] text-[#53636C]">
                {activeGuide.readTime}
              </span>
            </div>

            <h2 className="mt-3 font-heading text-[20px] font-semibold text-[#102C3A]">
              {activeGuide.title}
            </h2>

            <div className="mt-4">
              <SectionEyebrow>OVERVIEW</SectionEyebrow>
              <p className="mt-1.5 text-[13.5px] leading-[21px] text-[#53636C]">
                {activeGuide.overview}
              </p>
            </div>

            <div className="mt-5">
              <SectionEyebrow>KEY POINTS</SectionEyebrow>
              <ul className="mt-2 space-y-2.5 text-[13px] leading-[19px] text-[#102C3A]">
                {activeGuide.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#167C80]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/assistant/voice?prompt=${encodeURIComponent(`Tell me more about ${activeGuide.title}`)}`}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Ask in Voice Assistant</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Educational Guidance"
            text="Library summaries are designed for general health literacy and visit preparation, not individual diagnosis."
          />
        </aside>
      </div>
    </AppShell>
  );
}
