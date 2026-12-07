"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckSquare, Mic, Plus } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_TASKS = [
  { id: 1, title: "Vitamin D3 (1000 IU)", time: "8:00 AM • Completed", done: true },
  {
    id: 2,
    title: "Ceramide Barrier Cream",
    time: "8:30 AM • Completed",
    done: true,
  },
  { id: 3, title: "Hydration Goal 64 oz", time: "All Day • 40 oz logged", done: false },
  { id: 4, title: "Evening Skin Check-In", time: "7:30 PM • Pending", done: false },
  { id: 5, title: "Cetirizine 10 mg", time: "9:00 PM • Optional PRN", done: false },
];

export default function DailyCareChecklistPage() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const completed = tasks.filter((t) => t.done).length;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), title: newTask.trim(), time: "Added today", done: false },
    ]);
    setNewTask("");
    setShowAdd(false);
  };

  return (
    <AppShell
      title="Daily Care"
      subtitle="Today's medications & check-ins"
      primaryAction={
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Routine</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Today&apos;s Progress
              </h2>
              <StatusBadge>
                {completed} of {tasks.length} completed ({percent}%)
              </StatusBadge>
            </div>
            <ProgressBar percent={percent} />

            {showAdd ? (
              <form onSubmit={handleAdd} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Enter daily routine step..."
                  className="flex-1 rounded-lg border border-[#DCE6E3] px-3.5 py-2 text-[13.5px] focus:border-[#167C80] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white"
                >
                  Save
                </button>
              </form>
            ) : null}

            <div className="mt-5 space-y-2.5">
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4 hover:border-[#167C80]"
                >
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 h-4 w-4 accent-[#167C80]"
                  />
                  <div>
                    <div
                      className={`text-[14.5px] font-semibold ${
                        task.done
                          ? "text-[#53636C] line-through"
                          : "text-[#102C3A]"
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-[12.5px] text-[#53636C]">
                      {task.time}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-[#167C80]" />
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Active Care Plan
              </h2>
            </div>
            <p className="text-[14px] font-semibold text-[#102C3A]">
              Winter Skin &amp; Wellness
            </p>
            <p className="text-[12.5px] text-[#53636C]">Dr. Marcus Chen</p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/healthcare/medications"
                className="flex w-full items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                Open Medication Tracker
              </Link>
              <Link
                href="/healthcare/symptoms"
                className="flex w-full items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                Log Evening Symptom Check-In
              </Link>
            </div>
          </SurfaceCard>

          <SurfaceCard className="bg-[#EAF4F2]">
            <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
              Hands-Free Logging
            </h2>
            <p className="mt-1 text-[13px] text-[#004F52]">
              Simply tell MediVoice what you took or completed during your
              voice check-in.
            </p>
            <Link
              href="/assistant/voice"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#004F52]"
            >
              <Mic className="h-4 w-4" />
              <span>Log by Voice</span>
            </Link>
          </SurfaceCard>

          <DisclaimerBanner text="Daily routines track personal wellness habits and do not replace clinical prescription guidance." />
        </aside>
      </div>
    </AppShell>
  );
}
