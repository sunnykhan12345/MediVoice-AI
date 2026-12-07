"use client";

import { useState } from "react";
import Link from "next/link";
import { Droplets, Mic, Plus, Utensils } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  MetricTile,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_MEALS = [
  {
    name: "Oatmeal, Walnuts & Berries",
    time: "8:15 AM • Breakfast",
    tag: "Fiber & Omega-3",
  },
  {
    name: "Grilled Salmon & Greens Bowl",
    time: "12:45 PM • Lunch",
    tag: "Vitamin D Rich",
  },
  {
    name: "Herbal Tea & Almonds",
    time: "3:30 PM • Afternoon Snack",
    tag: "Warm Hydration",
  },
];

export default function NutritionHydrationPage() {
  const [waterOz, setWaterOz] = useState(40);
  const [meals, setMeals] = useState(INITIAL_MEALS);

  const handleLogMeal = () => {
    setMeals((prev) => [
      ...prev,
      {
        name: "Warm Vegetable Soup & Whole Grain Toast",
        time: "6:45 PM • Dinner",
        tag: "Hydrating",
      },
    ]);
  };

  return (
    <AppShell
      title="Nutrition & Hydration"
      subtitle="Daily water intake & meal log"
      primaryAction={
        <button
          type="button"
          onClick={handleLogMeal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Log Meal</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#DCE6E3] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C]">
                  HYDRATION GOAL
                </span>
                <button
                  type="button"
                  onClick={() => setWaterOz((w) => Math.min(96, w + 8))}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52] hover:bg-[#167C80] hover:text-white"
                >
                  <Droplets className="h-3 w-3" />
                  +8 oz
                </button>
              </div>
              <div className="mt-1.5 font-heading text-[24px] font-bold text-[#167C80] tabular-nums">
                {waterOz} / 64 oz
              </div>
              <div className="mt-2">
                <ProgressBar percent={Math.round((waterOz / 64) * 100)} />
              </div>
            </div>

            <MetricTile
              label="TODAY'S LOG"
              value={`${meals.length} entries`}
              subtext="Balanced meals"
            />
            <MetricTile
              label="VITAMIN D FOCUS"
              value="Salmon & Fortified"
              subtext="Supports lab target"
            />
          </div>

          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[18px] font-semibold text-[#102C3A]">
              Today&apos;s Meals
            </h2>
            <div className="space-y-3">
              {meals.map((meal, idx) => (
                <div
                  key={`${meal.name}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#167C80] border border-[#DCE6E3]">
                      <Utensils className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {meal.name}
                      </div>
                      <div className="text-[12.5px] text-[#53636C]">
                        {meal.time}
                      </div>
                    </div>
                  </div>
                  <StatusBadge>{meal.tag}</StatusBadge>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Weekly Patterns
            </h2>
            <div className="mt-2 font-heading text-[22px] font-bold text-[#167C80] tabular-nums">
              58 oz/day avg
            </div>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Consistent morning hydration aligns with calmer morning throat
              check-ins.
            </p>
            <Link
              href="/assistant/voice"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Log Meal by Voice</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="Informational Tracking"
            text="Nutrition logs support personal awareness and clinician visits rather than prescribed dietary therapy."
          />
        </aside>
      </div>
    </AppShell>
  );
}
