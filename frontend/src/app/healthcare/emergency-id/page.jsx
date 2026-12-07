"use client";

import { useState } from "react";
import Link from "next/link";
import { PhoneCall, Shield, ShieldAlert } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  KeyValueList,
  SectionEyebrow,
  StatusBadge,
  SurfaceCard,
  ToggleSwitch,
} from "@/components/ui/MediVoicePrimitives";

export default function EmergencyProfilePage() {
  const [lockScreenVisible, setLockScreenVisible] = useState(true);
  const [editing, setEditing] = useState(false);

  return (
    <AppShell
      title="Emergency Profile"
      subtitle="Medical ID, allergies & contacts"
      primaryAction={
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Shield className="h-4 w-4" />
          <span>{editing ? "Done Editing" : "Edit Medical ID"}</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE6E3] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#BA1A1A]/10 text-[#BA1A1A]">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-heading text-[18px] font-bold text-[#102C3A]">
                    Emergency Medical ID
                  </h2>
                  <p className="text-[12.5px] text-[#53636C]">
                    Critical summary for first responders
                  </p>
                </div>
              </div>
              <StatusBadge tone={lockScreenVisible ? "mint" : "neutral"}>
                {lockScreenVisible ? "Lock Screen Enabled" : "Private Only"}
              </StatusBadge>
            </div>

            <div className="mt-3">
              <ToggleSwitch
                label="Visible on Lock Screen"
                description="Allow responders to view Blood Type, Allergies, and Emergency Contacts without unlocking."
                checked={lockScreenVisible}
                onChange={setLockScreenVisible}
              />
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[18px] font-semibold text-[#102C3A]">
              Medical ID summary
            </h2>

            <KeyValueList
              items={[
                { label: "Full Name", value: "Maya Patel" },
                { label: "Date of Birth", value: "May 14, 1994" },
                { label: "Blood Type", value: "O+", accent: true },
                { label: "Organ Donor", value: "Yes" },
                { label: "Primary Language", value: "English" },
              ]}
            />

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4">
                <SectionEyebrow>ALLERGIES &amp; REACTIONS</SectionEyebrow>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusBadge tone="amber">Penicillin</StatusBadge>
                  <StatusBadge tone="amber">Latex</StatusBadge>
                </div>
              </div>
              <div className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4">
                <SectionEyebrow>ACTIVE MEDICATIONS</SectionEyebrow>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusBadge>Vitamin D3</StatusBadge>
                  <StatusBadge>Cetirizine 10 mg</StatusBadge>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4">
              <SectionEyebrow>HEALTH CONDITIONS</SectionEyebrow>
              <p className="mt-1.5 text-[13.5px] text-[#102C3A]">
                Mild seasonal allergies; intermittent winter skin dryness.
              </p>
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[17px] font-semibold text-[#102C3A]">
              Emergency Contacts
            </h2>
            <div className="space-y-3">
              {[
                { name: "Arjun Patel", role: "Spouse", phone: "+14155550112" },
                { name: "Priya Patel", role: "Family", phone: "+14155550139" },
              ].map((contact) => (
                <div
                  key={contact.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3.5"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-[#102C3A]">
                      {contact.name}
                    </div>
                    <div className="text-[12px] text-[#53636C]">
                      {contact.role}
                    </div>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#167C80] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#004F52]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Call</span>
                  </a>
                </div>
              ))}

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-white p-3.5">
                <div>
                  <div className="text-[14px] font-semibold text-[#102C3A]">
                    Dr. Elena Rostova
                  </div>
                  <div className="text-[12px] text-[#53636C]">Primary Care</div>
                </div>
                <Link
                  href="/healthcare/doctors"
                  className="text-[12.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
                >
                  View Team
                </Link>
              </div>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            tone="danger"
            title="Urgent Support"
            text="If you face an immediate medical emergency, dial 911 right away."
            actionHref="/help-support"
            actionLabel="Open Help & Support"
          />
        </aside>
      </div>
    </AppShell>
  );
}
