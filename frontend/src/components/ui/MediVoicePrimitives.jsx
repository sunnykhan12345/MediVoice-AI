"use client";

import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";

const BADGE_STYLES = {
  mint: "bg-[#EAF4F2] text-[#004F52] border border-transparent",
  neutral: "bg-[#F7F9F8] text-[#53636C] border border-[#DCE6E3]",
  amber: "bg-[#FFEEDD] text-[#462A00] border border-[#D69A48]/30",
  danger: "bg-[#BA1A1A]/10 text-[#BA1A1A] border border-[#BA1A1A]/20",
  teal: "bg-[#167C80] text-white border border-transparent",
};

export function SurfaceCard({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#DCE6E3] bg-white p-5 sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function StatusBadge({ children, tone = "mint", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${BADGE_STYLES[tone] || BADGE_STYLES.mint} ${className}`}
    >
      {children}
    </span>
  );
}

export function SectionEyebrow({ children, className = "" }) {
  return (
    <div
      className={`text-[11px] font-semibold uppercase tracking-[0.8px] text-[#004F52] ${className}`}
    >
      {children}
    </div>
  );
}

export function FilterPills({ options, value, onChange, rightLabel }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {options.map((opt) => {
          const id = typeof opt === "string" ? opt : opt.id;
          const label = typeof opt === "string" ? opt : opt.label;
          const active = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors duration-150 ${
                active
                  ? "bg-[#167C80] text-white"
                  : "border border-[#DCE6E3] bg-white text-[#53636C] hover:border-[#167C80] hover:text-[#102C3A]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      {rightLabel ? (
        <span className="text-[12.5px] font-medium text-[#53636C] tabular-nums">
          {rightLabel}
        </span>
      ) : null}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#53636C]"
        strokeWidth={1.75}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] py-2.5 pl-10 pr-3.5 text-[13.5px] text-[#102C3A] placeholder:text-[#53636C] focus:border-[#167C80] focus:bg-white focus:outline-none"
      />
    </div>
  );
}

export function KeyValueList({ items }) {
  return (
    <dl className="space-y-2.5 text-[13.5px]">
      {items.map((item, idx) => (
        <div
          key={item.label}
          className={`flex items-center justify-between gap-3 ${
            idx < items.length - 1 ? "border-b border-[#DCE6E3] pb-2.5" : ""
          }`}
        >
          <dt className="text-[#53636C]">{item.label}</dt>
          <dd
            className={`text-right font-semibold tabular-nums ${
              item.accent ? "text-[#167C80]" : "text-[#102C3A]"
            }`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function DisclaimerBanner({
  title,
  text = "Informational support only — not a medical diagnosis or substitute for a qualified clinician.",
  actionHref,
  actionLabel,
  tone = "mint",
}) {
  const isDanger = tone === "danger";
  const isAmber = tone === "amber";
  const containerClass = isDanger
    ? "border-[#BA1A1A]/25 bg-[#BA1A1A]/5 text-[#BA1A1A]"
    : isAmber
      ? "border-[#D69A48]/35 bg-[#FFEEDD] text-[#462A00]"
      : "border-[#DCE6E3] bg-[#EAF4F2] text-[#004F52]";

  return (
    <section className={`rounded-2xl border p-5 ${containerClass}`}>
      <div className="flex items-start gap-2.5">
        <ShieldCheck
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            isDanger
              ? "text-[#BA1A1A]"
              : isAmber
                ? "text-[#462A00]"
                : "text-[#167C80]"
          }`}
          strokeWidth={1.75}
        />
        <div className="space-y-1.5">
          {title ? (
            <h3 className="font-heading text-[14.5px] font-semibold">
              {title}
            </h3>
          ) : null}
          <p className="text-[12.5px] leading-[19px]">{text}</p>
          {actionHref && actionLabel ? (
            <Link
              href={actionHref}
              className="inline-block pt-1 text-[12.5px] font-semibold underline hover:opacity-80"
            >
              {actionLabel} &rarr;
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <div className="text-[14px] font-semibold text-[#102C3A]">{label}</div>
        {description ? (
          <p className="mt-0.5 text-[12.5px] text-[#53636C]">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 ${
          checked ? "bg-[#167C80]" : "bg-[#DCE6E3]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-150 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export function MetricTile({ label, value, subtext, accent = false }) {
  return (
    <div className="rounded-xl border border-[#DCE6E3] bg-white p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C]">
        {label}
      </div>
      <div
        className={`mt-1.5 font-heading text-[24px] leading-[30px] font-bold tabular-nums ${
          accent ? "text-[#167C80]" : "text-[#102C3A]"
        }`}
      >
        {value}
      </div>
      {subtext ? (
        <div className="mt-1 text-[12px] text-[#53636C]">{subtext}</div>
      ) : null}
    </div>
  );
}

export function ProgressBar({ percent, color = "#167C80" }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF4F2]">
      <div
        className="h-full rounded-full transition-all duration-200"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
