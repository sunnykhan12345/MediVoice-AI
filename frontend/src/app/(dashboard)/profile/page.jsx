"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Shield, Users } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  KeyValueList,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";

const INITIAL_MEMBERS = [
  {
    id: "maya",
    name: "Maya Patel",
    role: "Primary",
    sessions: "14 sessions",
    status: "Active",
    focus: "Respiratory & Skin",
    allergies: "Penicillin, Latex",
  },
  {
    id: "arjun",
    name: "Arjun Patel",
    role: "Spouse",
    sessions: "4 sessions",
    status: "Active",
    focus: "Annual Wellness & Sleep",
    allergies: "None listed",
  },
  {
    id: "priya",
    name: "Priya Patel",
    role: "Child",
    sessions: "2 sessions",
    status: "Linked",
    focus: "Pediatric Seasonal Check-Ins",
    allergies: "Tree Pollen (Spring)",
  },
];

export default function FamilyProfilesPage() {
  const { isAuthenticated } = useAuth();
  const { profiles, activeProfileId, switchProfile, createProfile } = useProfiles();
  const [localMembers, setLocalMembers] = useState(INITIAL_MEMBERS);
  const [selectedId, setSelectedId] = useState("maya");
  const [newName, setNewName] = useState("");
  const [relationship, setRelationship] = useState("Parent");
  const [activeSessionCount, setActiveSessionCount] = useState(null);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (active) setActiveSessionCount(null);
      });
      return () => {
        active = false;
      };
    }
    aiService
      .listConversations()
      .then((res) => {
        if (active) setActiveSessionCount(res.count ?? (res.items || []).length);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId]);

  const members = useMemo(() => {
    if (!isAuthenticated || !profiles.length) return localMembers;
    return profiles.map((p) => ({
      id: p._id,
      name: p.fullName,
      role: p.relationship,
      sessions:
        p._id === activeProfileId && activeSessionCount !== null
          ? `${activeSessionCount} session${activeSessionCount === 1 ? "" : "s"}`
          : p.isDefault
            ? "Primary"
            : "Household",
      status: p._id === activeProfileId ? "Active" : "Linked",
      focus: p.primaryFocus || "General Wellness",
      allergies: p.knownAllergies?.length ? p.knownAllergies.join(", ") : "None listed",
    }));
  }, [isAuthenticated, profiles, activeProfileId, activeSessionCount, localMembers]);

  const activeMember =
    members.find((m) => m.id === (selectedId || activeProfileId)) || members[0];

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    if (isAuthenticated) {
      try {
        const createdProfile = await createProfile({
          fullName: newName.trim(),
          relationship: relationship.toLowerCase(),
        });
        switchProfile(createdProfile._id);
        setSelectedId(createdProfile._id);
        setNewName("");
        return;
      } catch {
        // Fallback below if error
      }
    }

    const created = {
      id: `member-${Date.now()}`,
      name: newName.trim(),
      role: relationship,
      sessions: "0 sessions",
      status: "Active",
      focus: "General Wellness",
      allergies: "None listed",
    };
    setLocalMembers((prev) => [...prev, created]);
    setSelectedId(created.id);
    setNewName("");
  };

  return (
    <AppShell
      title="Family Profiles"
      subtitle="Separate timelines & voice logs per member"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[18px] font-semibold text-[#102C3A]">
                Household members
              </h2>
              <StatusBadge>{members.length} profiles</StatusBadge>
            </div>

            <div className="space-y-3">
              {members.map((member) => {
                const selected = activeMember.id === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedId(member.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[#167C80] bg-[#EAF4F2]/50"
                        : "border-[#DCE6E3] bg-white hover:bg-[#F7F9F8]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#102C3A] text-[13px] font-bold text-white">
                        {member.name
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <div>
                        <div className="font-heading text-[15.5px] font-semibold text-[#102C3A]">
                          {member.name}
                        </div>
                        <div className="text-[12.5px] text-[#53636C]">
                          {member.role} &bull; {member.sessions}
                        </div>
                      </div>
                    </div>
                    <StatusBadge tone={selected ? "teal" : "mint"}>
                      {member.status}
                    </StatusBadge>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Add Family Member
            </h2>
            <form
              onSubmit={handleAddMember}
              className="grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name"
                className="rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="Relationship"
                className="rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Profile</span>
              </button>
            </form>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                  Selected Profile
                </h2>
                <p className="text-[12.5px] text-[#53636C]">
                  {activeMember.name}
                </p>
              </div>
            </div>

            <KeyValueList
              items={[
                { label: "Role", value: activeMember.role },
                { label: "Logged Sessions", value: activeMember.sessions },
                { label: "Active Focus", value: activeMember.focus, accent: true },
                { label: "Allergies", value: activeMember.allergies },
              ]}
            />

            <div className="mt-5 space-y-2.5">
              <Link
                href="/dashboard"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/healthcare/emergency-id"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <Shield className="h-4 w-4 text-[#167C80]" />
                <span>View Emergency Medical ID</span>
              </Link>
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Separate Histories"
            text="Each family profile keeps its own private voice logs, symptom photos, medications, and context memory."
          />
        </aside>
      </div>
    </AppShell>
  );
}
