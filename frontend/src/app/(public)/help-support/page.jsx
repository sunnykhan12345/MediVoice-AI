"use client";

import { useState } from "react";
import { ChevronDown, LifeBuoy, PhoneCall, Send } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import {
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/MediVoicePrimitives";

const FAQS = [
  {
    q: "Does MediVoice AI provide a medical diagnosis?",
    a: "No. MediVoice AI offers calm, informational guidance and helps organize your symptoms, photos, and questions for a qualified clinician.",
  },
  {
    q: "How is my voice and photo privacy protected?",
    a: "All voice transcripts, symptom photos, and visit briefs are encrypted. You control retention and sharing settings in Settings & Privacy.",
  },
  {
    q: "How do I share a Visit Summary with my doctor?",
    a: "Open Visit Summary to copy your pre-appointment brief, or generate a time-limited, revocable Shareable Visit Link.",
  },
  {
    q: "What lighting works best for Visual Check photos?",
    a: "Indirect natural daylight without harsh shadows gives the clearest surface reference for follow-up comparisons.",
  },
];

export default function HelpSupportPage() {
  const [openIndex, setOpenIndex] = useState(0);
  const [topic, setTopic] = useState("Account & Privacy");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSent(true);
    setMessage("");
  };

  return (
    <AppShell
      title="Help & Support"
      subtitle="Emergency resources, FAQs & member help"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#BA1A1A]/30 bg-[#BA1A1A]/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <StatusBadge tone="danger">Urgent Safety Notice</StatusBadge>
                <h2 className="mt-2 font-heading text-[20px] font-bold text-[#102C3A]">
                  Medical Emergency or Crisis?
                </h2>
                <p className="mt-1 text-[13.5px] leading-[21px] text-[#53636C]">
                  MediVoice AI cannot handle emergencies. If you experience
                  severe chest pain, difficulty breathing, or acute distress,
                  contact emergency services immediately.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="tel:911"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#BA1A1A] px-4 py-2.5 text-[13.5px] font-semibold text-white"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Emergency: 911</span>
                </a>
                <a
                  href="tel:988"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#BA1A1A]/30 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#BA1A1A]"
                >
                  <LifeBuoy className="h-4 w-4" />
                  <span>Crisis Line: 988</span>
                </a>
              </div>
            </div>
          </section>

          <SurfaceCard>
            <h2 className="mb-4 font-heading text-[18px] font-semibold text-[#102C3A]">
              Common Questions
            </h2>
            <div className="divide-y divide-[#DCE6E3]">
              {FAQS.map((faq, idx) => {
                const open = openIndex === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 py-1 text-left"
                    >
                      <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#53636C] transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {open ? (
                      <p className="mt-2 text-[13.5px] leading-[21px] text-[#53636C]">
                        {faq.a}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>

        <aside>
          <SurfaceCard>
            <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
              Contact Support
            </h2>
            <p className="mt-1 text-[13px] text-[#53636C]">
              Need help with your account, billing, or device sync? Send our
              member support team a note.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#102C3A]">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE6E3] bg-white px-3 py-2 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:outline-none"
                >
                  <option>Account &amp; Privacy</option>
                  <option>Voice &amp; Visual Check</option>
                  <option>Billing &amp; Membership</option>
                  <option>Connected Devices</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#102C3A]">
                  How can we help?
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your question..."
                  className="w-full rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] p-3 text-[13.5px] text-[#102C3A] focus:border-[#167C80] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#004F52]"
              >
                <Send className="h-4 w-4" />
                <span>Send Message</span>
              </button>
              {sent ? (
                <p className="rounded-lg bg-[#EAF4F2] p-2.5 text-[12.5px] font-medium text-[#004F52]">
                  Support request received. Expect a reply within 1 business day.
                </p>
              ) : null}
            </form>
          </SurfaceCard>
        </aside>
      </div>
    </AppShell>
  );
}
