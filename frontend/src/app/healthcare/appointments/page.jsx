"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, FileCheck2, Video } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const TIME_SLOTS = ["9:00 AM", "10:30 AM", "1:15 PM", "3:45 PM"];

export default function AppointmentsPage() {
  const [provider, setProvider] = useState("Dr. Elena Rostova — Primary Care");
  const [date, setDate] = useState("2026-12-12");
  const [visitType, setVisitType] = useState("Video Visit");
  const [timeSlot, setTimeSlot] = useState("10:30 AM");
  const [requested, setRequested] = useState(false);

  const handleRequest = (e) => {
    e.preventDefault();
    setRequested(true);
  };

  return (
    <AppShell
      title="Appointments"
      subtitle="Schedule & prepare for clinician visits"
      primaryAction={
        <Link
          href="/healthcare/telehealth"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Video className="h-4 w-4" />
          <span>Join Video Room</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SurfaceCard>
            <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
              Request Follow-Up
            </h2>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Select your provider, preferred date, and visit format.
            </p>

            <form onSubmit={handleRequest} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                    Provider
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                  >
                    <option>Dr. Elena Rostova — Primary Care</option>
                    <option>Dr. Marcus Chen — Dermatology</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 text-[13px] font-semibold text-[#102C3A]">
                  Visit Type
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {["In-Person", "Video Visit"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVisitType(type)}
                      className={`rounded-xl border py-2.5 text-[13.5px] font-semibold transition-colors ${
                        visitType === type
                          ? "border-[#167C80] bg-[#EAF4F2] text-[#004F52]"
                          : "border-[#DCE6E3] bg-white text-[#102C3A] hover:bg-[#F7F9F8]"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[13px] font-semibold text-[#102C3A]">
                  Available Times
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-lg border py-2 text-[13px] font-semibold tabular-nums transition-colors ${
                        timeSlot === slot
                          ? "border-[#167C80] bg-[#167C80] text-white"
                          : "border-[#DCE6E3] bg-[#F7F9F8] text-[#102C3A] hover:border-[#167C80]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#167C80] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#004F52]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Request Appointment</span>
                </button>
                {requested ? (
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#167C80]">
                    <CheckCircle2 className="h-4 w-4" />
                    Request sent for {date} at {timeSlot} ({visitType})
                  </span>
                ) : null}
              </div>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Confirmed Visit
              </h2>
              <StatusBadge>Dec 9</StatusBadge>
            </div>
            <div className="text-[15.5px] font-semibold text-[#102C3A]">
              Dr. Elena Rostova
            </div>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Pacific Family Clinic &bull; 10:30 AM
            </p>
            <div className="mt-4 space-y-2.5">
              <Link
                href="/assistant/summary"
                className="flex w-full items-center justify-center rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                Prepare Visit Summary
              </Link>
              <Link
                href="/healthcare/pre-visit-intake"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <FileCheck2 className="h-4 w-4 text-[#167C80]" />
                <span>Complete Pre-Visit Intake</span>
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Visit Reminders"
            text="Complete your Pre-Visit Intake 24 hours ahead so your clinician can review your symptom brief before you arrive."
          />
        </aside>
      </div>
    </AppShell>
  );
}
