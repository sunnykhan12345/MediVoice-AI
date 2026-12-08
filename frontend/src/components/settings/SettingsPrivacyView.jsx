"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, LogOut, ShieldCheck, Trash2, Users } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  StatusBadge,
  SurfaceCard,
  ToggleSwitch,
} from "@/components/ui/MediVoicePrimitives";
import { VOICE_LANGUAGES } from "@/constants/languages";
import { useAuth } from "@/context/AuthContext";
import { settingsService } from "@/services/settingsService";

export default function SettingsPrivacyView({ section = "all" }) {
  const router = useRouter();
  const { user, isAuthenticated, logout, setUser } = useAuth();
  const [fullName, setFullName] = useState("Maya Patel");
  const [email, setEmail] = useState("maya.patel@gmail.com");
  const [voiceLang, setVoiceLang] = useState("English (US)");
  const [defaultMode, setDefaultMode] = useState("Full Multimodal");
  const [savedProfile, setSavedProfile] = useState(false);

  const [autoLinkPhotos, setAutoLinkPhotos] = useState(true);
  const [spokenVisuals, setSpokenVisuals] = useState(true);
  const [eveningReminder, setEveningReminder] = useState(false);

  const [saveHistory, setSaveHistory] = useState(true);
  const [privateVault, setPrivateVault] = useState(true);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    settingsService
      .getSettings()
      .then((data) => {
        if (!active) return;
        if (data.account?.fullName) setFullName(data.account.fullName);
        if (data.account?.email) setEmail(data.account.email);
        if (data.settings?.preferences?.voiceLanguage) {
          setVoiceLang(data.settings.preferences.voiceLanguage);
        }
        if (typeof data.settings?.privacy?.saveSessionHistory === "boolean") {
          setSaveHistory(data.settings.privacy.saveSessionHistory);
        }
        if (typeof data.settings?.privacy?.retainVisualChecks === "boolean") {
          setPrivateVault(data.settings.privacy.retainVisualChecks);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?._id]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      try {
        const res = await settingsService.updateSettings({
          fullName,
          preferences: { voiceLanguage: voiceLang },
          privacy: {
            saveSessionHistory: saveHistory,
            retainVisualChecks: privateVault,
          },
        });
        setUser((prev) =>
          prev ? { ...prev, fullName: res.account.fullName, settings: res.settings } : prev
        );
      } catch {
        // Ignore offline errors in preview
      }
    }
    setSavedProfile(true);
    setTimeout(() => setSavedProfile(false), 2500);
  };

  const handleTogglePrivacy = async (key, value, setter) => {
    setter(value);
    if (!isAuthenticated) return;
    try {
      await settingsService.updateSettings({
        privacy: { [key]: value },
      });
    } catch {
      // Revert only if needed
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Account, voice preferences & privacy"
    >
      {/* Settings Section Sub-Nav */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { label: "Account", href: "/settings/account", key: "account" },
          { label: "Preferences", href: "/settings/preferences", key: "preferences" },
          { label: "Privacy & Data", href: "/settings/privacy", key: "privacy" },
          { label: "Plan & Billing", href: "/settings/billing", key: "billing" },
          { label: "Caregiver Permissions", href: "/settings/caregivers", key: "caregivers" },
        ].map((tab) => {
          const active =
            section === tab.key || (section === "all" && tab.key === "privacy");
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                active
                  ? "bg-[#167C80] text-white"
                  : "border border-[#DCE6E3] bg-white text-[#53636C] hover:text-[#102C3A]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SurfaceCard>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE6E3] pb-5">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#167C80] text-[15px] font-bold text-white">
                  {(fullName || "User")
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0].toUpperCase())
                    .join("") || "U"}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-[18px] font-bold text-[#102C3A]">
                      {fullName}
                    </h2>
                    <StatusBadge>Multimodal Plan</StatusBadge>
                  </div>
                  <p className="text-[13px] text-[#53636C]">{email}</p>
                </div>
              </div>

              <Link
                href="/settings/billing"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                <CreditCard className="h-4 w-4 text-[#167C80]" />
                <span>Manage Plan</span>
              </Link>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                  Voice Language
                </label>
                <select
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                >
                  {VOICE_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-[#102C3A]">
                  Default Mode
                </label>
                <select
                  value={defaultMode}
                  onChange={(e) => setDefaultMode(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3.5 py-2.5 text-[14px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                >
                  <option>Full Multimodal</option>
                  <option>Voice-First</option>
                  <option>Text-Only</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-1 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#167C80] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#004F52]"
                >
                  Save Profile
                </button>
                {savedProfile ? (
                  <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#167C80]">
                    <CheckCircle2 className="h-4 w-4" />
                    Profile saved
                  </span>
                ) : null}
              </div>
            </form>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[18px] font-semibold text-[#102C3A]">
              Assistant Preferences
            </h2>
            <div className="divide-y divide-[#DCE6E3]">
              <ToggleSwitch
                label="Auto-link uploaded photos"
                description="Automatically connect Visual Check photos to your active Voice Assistant session."
                checked={autoLinkPhotos}
                onChange={setAutoLinkPhotos}
              />
              <ToggleSwitch
                label="Spoken visual summaries"
                description="Read calm plain-language image observations aloud during live voice mode."
                checked={spokenVisuals}
                onChange={setSpokenVisuals}
              />
              <ToggleSwitch
                label="Evening check-in reminder"
                description="Receive a gentle 8:00 PM prompt to log symptom changes or daily care."
                checked={eveningReminder}
                onChange={setEveningReminder}
              />
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Privacy &amp; Data
              </h2>
              <StatusBadge>
                <ShieldCheck className="h-3.5 w-3.5" />
                Encrypted
              </StatusBadge>
            </div>
            <div className="divide-y divide-[#DCE6E3]">
              <ToggleSwitch
                label="Save session history"
                description="Store transcripts in your Health Timeline."
                checked={saveHistory}
                onChange={(val) =>
                  handleTogglePrivacy("saveSessionHistory", val, setSaveHistory)
                }
              />
              <ToggleSwitch
                label="Private photo vault"
                description="Keep uploaded symptom images encrypted and member-only."
                checked={privateVault}
                onChange={(val) =>
                  handleTogglePrivacy("retainVisualChecks", val, setPrivateVault)
                }
              />
            </div>
            <p className="mt-3 text-[12.5px] leading-[19px] text-[#53636C]">
              Your health conversations are never used for third-party
              advertising. You can export or revoke shared links anytime.
            </p>
            <Link
              href="/settings/caregivers"
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#167C80] hover:text-[#004F52]"
            >
              <Users className="h-4 w-4" />
              <span>Manage Caregiver Permissions &rarr;</span>
            </Link>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Account Access
            </h2>
            <div className="space-y-2.5">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setCleared(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#BA1A1A]/30 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#BA1A1A] hover:bg-[#BA1A1A]/5"
              >
                <Trash2 className="h-4 w-4" />
                <span>Clear Session History</span>
              </button>
              {cleared ? (
                <p className="text-center text-[12px] font-medium text-[#53636C]">
                  Session history cleared for this device preview.
                </p>
              ) : null}
            </div>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
