"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Plus, ShieldOff, UserCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  FilterPills,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_CAREGIVERS = [
  {
    id: "david",
    name: "David Patel",
    relation: "Spouse",
    status: "Active Access",
    permissions: {
      timeline: true,
      medications: true,
      labs: false,
      emergency: true,
    },
  },
  {
    id: "anita",
    name: "Anita Patel",
    relation: "Mother",
    status: "Active Access",
    permissions: {
      timeline: false,
      medications: true,
      labs: false,
      emergency: true,
    },
  },
  {
    id: "rohan",
    name: "Rohan Patel",
    relation: "Brother",
    status: "Pending",
    permissions: {
      timeline: false,
      medications: false,
      labs: false,
      emergency: true,
    },
  },
];

const PERMISSION_LABELS = [
  { key: "timeline", label: "Health Timeline & Summaries" },
  { key: "medications", label: "Medications & Daily Care" },
  { key: "labs", label: "Lab Results & Screenings" },
  { key: "emergency", label: "Emergency Profile & ID" },
];

export default function CaregiverPermissionsPage() {
  const [caregivers, setCaregivers] = useState(INITIAL_CAREGIVERS);
  const [filter, setFilter] = useState("All Caregivers");
  const [selectedId, setSelectedId] = useState("david");
  const [savedNotice, setSavedNotice] = useState(false);

  const filtered = useMemo(() => {
    return caregivers.filter((c) =>
      filter === "All Caregivers" ? true : c.status === filter
    );
  }, [caregivers, filter]);

  const activeCaregiver =
    filtered.find((c) => c.id === selectedId) || filtered[0] || caregivers[0];

  const togglePermission = (key) => {
    setCaregivers((prev) =>
      prev.map((c) =>
        c.id === activeCaregiver.id
          ? {
              ...c,
              permissions: { ...c.permissions, [key]: !c.permissions[key] },
            }
          : c
      )
    );
  };

  const handleInvite = () => {
    const id = `cg-${Date.now()}`;
    setCaregivers((prev) => [
      ...prev,
      {
        id,
        name: "Invited Caregiver",
        relation: "Family Member",
        status: "Pending",
        permissions: {
          timeline: false,
          medications: false,
          labs: false,
          emergency: true,
        },
      },
    ]);
    setSelectedId(id);
    setFilter("All Caregivers");
  };

  const handleRevoke = () => {
    setCaregivers((prev) => prev.filter((c) => c.id !== activeCaregiver.id));
  };

  return (
    <AppShell
      title="Caregiver & Permissions"
      subtitle="Shared access for family & trusted caregivers"
      primaryAction={
        <button
          type="button"
          onClick={handleInvite}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Invite Caregiver</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SurfaceCard>
            <FilterPills
              options={["All Caregivers", "Active Access", "Pending"]}
              value={filter}
              onChange={setFilter}
              rightLabel={`${filtered.length} caregivers`}
            />
          </SurfaceCard>

          <div className="space-y-3">
            {filtered.map((cg) => {
              const selected = activeCaregiver?.id === cg.id;
              return (
                <button
                  key={cg.id}
                  type="button"
                  onClick={() => setSelectedId(cg.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-5 text-left transition-colors ${
                    selected
                      ? "border-[#167C80] bg-[#EAF4F2]/40"
                      : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                      <UserCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold text-[#102C3A]">
                        {cg.name}
                      </h2>
                      <p className="text-[12.5px] text-[#53636C]">
                        {cg.relation}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    tone={cg.status === "Active Access" ? "mint" : "amber"}
                  >
                    {cg.status === "Pending" ? "Pending Invite" : "Active"}
                  </StatusBadge>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          {activeCaregiver ? (
            <SurfaceCard>
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Caregiver permissions
              </h2>
              <p className="mt-1 text-[13px] text-[#53636C]">
                Scoped access for {activeCaregiver.name}
              </p>

              <div className="mt-4 space-y-2.5">
                {PERMISSION_LABELS.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(activeCaregiver.permissions[item.key])}
                      onChange={() => togglePermission(item.key)}
                      className="h-4 w-4 accent-[#167C80]"
                    />
                    <span className="text-[13.5px] font-medium text-[#102C3A]">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {savedNotice ? "Permissions Saved" : "Save Permissions"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleRevoke}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#BA1A1A]/30 bg-white px-4 py-2 text-[13px] font-semibold text-[#BA1A1A] hover:bg-[#BA1A1A]/5"
                >
                  <ShieldOff className="h-4 w-4" />
                  <span>Revoke Access</span>
                </button>
              </div>
            </SurfaceCard>
          ) : null}

          <DisclaimerBanner
            title="You Stay in Control"
            text="Caregiver permissions can be scoped per record category or revoked immediately at any time."
            actionHref="/settings/privacy"
            actionLabel="Review Privacy Controls"
          />
        </aside>
      </div>
    </AppShell>
  );
}
