"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Phone, Plus, Stethoscope } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_PROVIDERS = [
  {
    name: "Dr. Elena Rostova",
    specialty: "Primary Care • Pacific Family Clinic",
    phone: "(415) 555-0148",
    actionLabel: "Prepare Brief",
    href: "/assistant/summary",
  },
  {
    name: "Dr. Marcus Chen",
    specialty: "Dermatology • Bay Area Skin Center",
    phone: "(415) 555-0192",
    actionLabel: "Prepare Brief",
    href: "/assistant/summary",
  },
  {
    name: "Bayview Pharmacy",
    specialty: "Preferred Pharmacy • Walgreens #4102",
    phone: "(415) 555-0164",
    actionLabel: "Care Log",
    href: "/healthcare/medications",
  },
];

export default function CareTeamPage() {
  const [providers, setProviders] = useState(INITIAL_PROVIDERS);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setProviders((prev) => [
      ...prev,
      {
        name: name.trim(),
        specialty: specialty.trim() || "Care Provider",
        phone: phone.trim() || "(415) 555-0100",
        actionLabel: "Prepare Brief",
        href: "/assistant/summary",
      },
    ]);
    setName("");
    setSpecialty("");
    setPhone("");
  };

  return (
    <AppShell
      title="Care Team"
      subtitle="Doctors, clinics & pharmacy contacts"
      primaryAction={
        <Link
          href="/healthcare/appointments"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Calendar className="h-4 w-4" />
          <span>Appointments</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            {providers.map((p) => (
              <SurfaceCard key={p.name}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {p.name}
                      </h2>
                      <p className="text-[13px] text-[#53636C]">
                        {p.specialty}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#102C3A]">
                        <Phone className="h-3.5 w-3.5 text-[#167C80]" />
                        {p.phone}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={p.href}
                    className="rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                  >
                    {p.actionLabel}
                  </Link>
                </div>
              </SurfaceCard>
            ))}
          </div>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Add Care Contact
            </h2>
            <form
              onSubmit={handleAdd}
              className="grid grid-cols-1 gap-3 sm:grid-cols-4"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Doctor or clinic name"
                className="rounded-lg border border-[#DCE6E3] px-3 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Specialty"
                className="rounded-lg border border-[#DCE6E3] px-3 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="rounded-lg border border-[#DCE6E3] px-3 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Next Visit
              </h2>
              <StatusBadge>Dec 9</StatusBadge>
            </div>
            <div className="text-[15px] font-semibold text-[#102C3A]">
              Dr. Elena Rostova
            </div>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Pacific Family Clinic &bull; 10:30 AM
            </p>
            <Link
              href="/assistant/summary"
              className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
            >
              Open Visit Summary
            </Link>
          </SurfaceCard>

          <DisclaimerBanner
            title="You Control Sharing"
            text="MediVoice AI never contacts providers or shares your timeline automatically unless you create a visit brief or link."
          />
        </aside>
      </div>
    </AppShell>
  );
}
