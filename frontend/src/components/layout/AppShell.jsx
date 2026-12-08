"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from "lucide-react";
import MediVoiceLogo from "./MediVoiceLogo";
import { NAV_GROUPS, PRIMARY_NAV } from "@/constants/navigation";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";

export default function AppShell({
  title,
  subtitle,
  primaryAction,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { profiles, activeProfile, activeProfileId, switchProfile } = useProfiles();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const displayName = activeProfile?.fullName || user?.fullName || "Maya Patel";
  const displayPlan = isAuthenticated
    ? `${(user?.planTier || "plus").toUpperCase()} Plan`
    : "Preview Mode";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "MP";

  const handleSignOut = async () => {
    await logout();
    router.push("/login");
  };

  const isRouteActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const defaultOpenGroup =
    NAV_GROUPS.find((g) => g.items.some((item) => isRouteActive(item.href)))
      ?.id || "assistant";

  const [openGroups, setOpenGroups] = useState({
    [defaultOpenGroup]: true,
  });

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto pr-1.5">
        <div className="mb-5 flex items-center justify-between px-2 py-2">
          <Link href="/" onClick={() => setMobileNavOpen(false)}>
            <MediVoiceLogo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors duration-150 ${
                  active
                    ? "bg-[#167C80] font-semibold text-white"
                    : "font-medium text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
          {NAV_GROUPS.map((group) => {
            const groupActive = group.items.some((i) => isRouteActive(i.href));
            const isOpen = openGroups[group.id] ?? groupActive;

            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.7px] text-white/60 transition-colors hover:bg-white/5 hover:text-white/90"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.75}
                  />
                </button>

                {isOpen ? (
                  <div className="mt-1 space-y-0.5 pl-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isRouteActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileNavOpen(false)}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors duration-150 ${
                            active
                              ? "bg-[#167C80] font-semibold text-white"
                              : "font-medium text-white/75 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
        <Link
          href="/settings/privacy"
          onClick={() => setMobileNavOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors duration-150 ${
            pathname.startsWith("/settings") &&
            pathname !== "/settings/billing" &&
            pathname !== "/settings/caregivers"
              ? "bg-[#167C80] font-semibold text-white"
              : "font-medium text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Settings &amp; Privacy</span>
        </Link>

        <Link
          href="/profile"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#167C80] text-[12px] font-bold text-white">
            {initials}
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-semibold text-white">
              {displayName}
            </div>
            <div className="truncate text-[11.5px] text-white/70">
              {displayPlan}
            </div>
          </div>
        </Link>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        ) : (
          <Link
            href="/login"
            onClick={() => setMobileNavOpen(false)}
            className="block rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-center text-[12px] font-semibold text-white/90 hover:bg-white/10"
          >
            Sign In for Live Sync
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F9F8] text-[#102C3A]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 bg-[#102C3A] text-white lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#102C3A]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-[268px] bg-[#102C3A] text-white">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#DCE6E3] bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-[#DCE6E3] p-2 text-[#102C3A] hover:bg-[#F7F9F8] lg:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-heading text-[20px] leading-[28px] font-bold text-[#102C3A] sm:text-[22px]">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="truncate text-[13px] text-[#53636C]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {profiles.length > 0 ? (
                <select
                  aria-label="Active family profile"
                  value={activeProfileId || ""}
                  onChange={(e) => switchProfile(e.target.value)}
                  className="hidden rounded-lg border border-[#DCE6E3] bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-[#102C3A] focus:border-[#167C80] focus:outline-none sm:block"
                >
                  {profiles.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.fullName} ({p.relationship})
                    </option>
                  ))}
                </select>
              ) : null}

              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE6E3] bg-white text-[#102C3A] transition-colors duration-150 hover:bg-[#F7F9F8]"
              >
                <Bell className="h-4 w-4" strokeWidth={1.75} />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#167C80]" />
              </Link>

              {primaryAction || (
                <Link
                  href="/assistant/voice"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  <span>New Session</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
