"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pill, Plus, RefreshCw } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { clinicalService } from "@/services/clinicalService";

const INITIAL_ITEMS = [
  {
    id: 1,
    name: "Ceramide Barrier Cream",
    note: "Apply to forearm after lukewarm shower",
    done: true,
  },
  {
    id: 2,
    name: "Vitamin D3 (1000 IU)",
    note: "Daily morning supplement with breakfast",
    done: true,
  },
  {
    id: 3,
    name: "Warm Hydration & Throat Rest",
    note: "Herbal tea or warm water in the morning",
    done: false,
  },
  {
    id: 4,
    name: "Bedroom Humidifier Check",
    note: "Refresh distilled water reservoir before sleep",
    done: false,
  },
];

export default function MedicationTrackerPage() {
  const { isAuthenticated } = useAuth();
  const { activeProfileId } = useProfiles();
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    clinicalService.medications
      .list()
      .then((res) => {
        if (!active || !res.items?.length) return;
        setItems(
          res.items.map((m) => ({
            id: m._id,
            name: m.name,
            note: [m.dosage, m.schedule].filter(Boolean).join(" • ") || "Daily",
            done: Boolean(m.takenToday),
            persisted: true,
          }))
        );
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const doneCount = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const toggleItem = async (id) => {
    const target = items.find((i) => i.id === id);
    const nextDone = !target?.done;
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, done: nextDone } : i))
    );
    if (isAuthenticated && target?.persisted) {
      await clinicalService.medications.toggleLog(id, nextDone).catch(() => null);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = newItem.trim();
    if (!trimmed) return;

    if (isAuthenticated) {
      try {
        const res = await clinicalService.medications.create({
          name: trimmed,
          schedule: "Daily",
        });
        setItems((prev) => [
          ...prev,
          {
            id: res.item._id,
            name: res.item.name,
            note: res.item.schedule || "Added today",
            done: Boolean(res.item.takenToday),
            persisted: true,
          },
        ]);
        setNewItem("");
        return;
      } catch {
        // Fallback below
      }
    }

    setItems((prev) => [
      ...prev,
      { id: Date.now(), name: trimmed, note: "Added today", done: false },
    ]);
    setNewItem("");
  };

  return (
    <AppShell
      title="Care Tracker"
      subtitle="Daily creams, supplements & routines"
      primaryAction={
        <Link
          href="/healthcare/refills"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Prescription Refills</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Today&apos;s Care Log
              </h2>
              <StatusBadge>
                {doneCount} of {items.length} logged
              </StatusBadge>
            </div>
            <ProgressBar percent={percent} />

            <div className="mt-5 space-y-2.5">
              {items.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4 transition-colors hover:border-[#167C80]"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1 h-4 w-4 accent-[#167C80]"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[14.5px] font-semibold ${
                        item.done
                          ? "text-[#53636C] line-through"
                          : "text-[#102C3A]"
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="text-[12.5px] text-[#53636C]">
                      {item.note}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <form onSubmit={handleAdd} className="mt-4 flex flex-wrap gap-2.5">
              <input
                type="text"
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                placeholder="Add care item"
                className="min-w-[200px] flex-1 rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Linked Symptoms
              </h2>
              <span className="text-[12px] text-[#53636C]">Dec 5</span>
            </div>
            <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#102C3A]">
                <Pill className="h-4 w-4 text-[#167C80]" />
                <span>Respiratory &amp; Skin Check</span>
              </div>
              <p className="mt-1 text-[12.5px] text-[#53636C]">
                Barrier cream and warm hydration are synced with your pre-visit
                brief.
              </p>
            </div>
            <Link
              href="/assistant/summary"
              className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              Include in Visit Summary
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Medication Guidance"
            text="MediVoice AI tracks your self-entered routines for visit clarity and does not prescribe or alter medication dosages."
          />
        </aside>
      </div>
    </AppShell>
  );
}
