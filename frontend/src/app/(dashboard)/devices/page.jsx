"use client";

import { useState } from "react";
import { Plus, RefreshCw, Watch } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  DisclaimerBanner,
  MetricTile,
  StatusBadge,
  SurfaceCard,
  ToggleSwitch,
} from "@/components/ui/MediVoicePrimitives";

const INITIAL_DEVICES = [
  {
    id: "watch",
    name: "Apple Watch Series 10",
    detail: "Steps, Resting HR & Workouts",
    lastSync: "Synced 8m ago",
  },
  {
    id: "oura",
    name: "Oura Ring Gen 4",
    detail: "Sleep Stages & Overnight HRV",
    lastSync: "Synced 22m ago",
  },
  {
    id: "withings",
    name: "Withings BPM Connect",
    detail: "Blood Pressure Readings",
    lastSync: "Synced Dec 4",
  },
];

export default function ConnectedDevicesPage() {
  const [devices, setDevices] = useState(INITIAL_DEVICES);
  const [voiceSync, setVoiceSync] = useState(true);
  const [visitExport, setVisitExport] = useState(true);

  const handleSync = (id) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, lastSync: "Synced just now" } : d))
    );
  };

  const handleConnect = () => {
    setDevices((prev) => [
      ...prev,
      {
        id: `dev-${Date.now()}`,
        name: "Smart Thermometer",
        detail: "Temperature Check-Ins",
        lastSync: "Connected just now",
      },
    ]);
  };

  return (
    <AppShell
      title="Connected Devices"
      subtitle="Wearables, vitals sync & permissions"
      primaryAction={
        <button
          type="button"
          onClick={handleConnect}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
        >
          <Plus className="h-4 w-4" />
          <span>Connect Device</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile label="RESTING HEART RATE" value="64 bpm" accent />
            <MetricTile label="LAST NIGHT SLEEP" value="7h 38m" />
            <MetricTile label="DAILY STEPS" value="7,420" />
          </div>

          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[18px] font-semibold text-[#102C3A]">
              Paired devices
            </h2>
            <div className="space-y-3">
              {devices.map((dev) => (
                <div
                  key={dev.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#167C80] border border-[#DCE6E3]">
                      <Watch className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {dev.name}
                      </div>
                      <div className="text-[12.5px] text-[#53636C]">
                        {dev.detail} &bull; {dev.lastSync}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge>Connected</StatusBadge>
                    <button
                      type="button"
                      onClick={() => handleSync(dev.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#102C3A] hover:bg-[#EAF4F2]"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#167C80]" />
                      <span>Sync Now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <aside className="space-y-6">
          <SurfaceCard>
            <h2 className="mb-3 font-heading text-[17px] font-semibold text-[#102C3A]">
              Sync Permissions
            </h2>
            <div className="divide-y divide-[#DCE6E3]">
              <ToggleSwitch
                label="Voice Assistant Context"
                description="Let MediVoice reference recent sleep and heart rate during check-ins."
                checked={voiceSync}
                onChange={setVoiceSync}
              />
              <ToggleSwitch
                label="Visit Summary Export"
                description="Include wearable vital snapshots in pre-appointment briefs."
                checked={visitExport}
                onChange={setVisitExport}
              />
            </div>
          </SurfaceCard>

          <DisclaimerBanner
            title="Your Data, Your Control"
            text="Disconnect any wearable or revoke context permissions at any time without losing your chat history."
          />
        </aside>
      </div>
    </AppShell>
  );
}
