"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Camera,
  CheckCircle2,
  Database,
  Layers,
  Lock,
  Menu,
  MessageSquare,
  Mic,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import MediVoiceLogo from "@/components/layout/MediVoiceLogo";
import LandingConsolePreview from "./LandingConsolePreview";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "AI Technology", href: "#ai-technology" },
];

const TRUST_BAR_ITEMS = [
  { label: "Multimodal AI Assistance", icon: Layers },
  { label: "Real-Time Voice Interaction", icon: Mic },
  { label: "Context-Aware Conversations", icon: MessageSquare },
  { label: "Privacy-Focused Experience", icon: ShieldCheck },
];

const STEPS = [
  {
    number: "01",
    eyebrow: "SHARE",
    title: "Express what you notice",
    description:
      "Describe your concerns through voice, text or relevant images.",
  },
  {
    number: "02",
    eyebrow: "UNDERSTAND",
    title: "Context & knowledge synthesis",
    description:
      "Specialized AI systems process the information, understand context and retrieve relevant knowledge.",
  },
  {
    number: "03",
    eyebrow: "RESPOND",
    title: "Clear, responsible guidance",
    description:
      "Receive understandable health information and appropriate next-step guidance.",
  },
];

const TECH_CAPABILITIES = [
  {
    title: "Multi-Agent Intelligence",
    description: "Coordinated specialists for intake, context, and guidance.",
    icon: Sparkles,
  },
  {
    title: "Context-Aware Memory",
    description: "Remembers timeline and details across your session.",
    icon: Brain,
  },
  {
    title: "Trusted Knowledge Retrieval",
    description: "Grounded in vetted clinical reference information.",
    icon: Database,
  },
  {
    title: "Multimodal Understanding",
    description: "Reason across voice tone, text, and visual context together.",
    icon: Layers,
  },
];

const PIPELINE_STAGES = [
  { title: "Voice & Visual Intake", status: "Captured" },
  { title: "Symptom Context & Memory", status: "Aligned" },
  { title: "Health Knowledge Retrieval", status: "Verified" },
  { title: "Clear, Responsible Response", status: "Delivered" },
];

const TRUST_CARDS = [
  {
    title: "Responsible AI guidance.",
    description:
      "Calm, measured explanations designed to inform rather than alarm.",
    icon: Sparkles,
  },
  {
    title: "Privacy-conscious information handling.",
    description:
      "Your conversations and uploaded images are handled with strict care.",
    icon: Lock,
  },
  {
    title: "Transparent AI limitations.",
    description:
      "Clear communication about what AI can observe and where human care is needed.",
    icon: ShieldCheck,
  },
  {
    title: "Appropriate professional medical referral.",
    description:
      "Proactive encouragement to seek qualified clinicians for evaluation and care.",
    icon: Stethoscope,
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#102C3A]">
      {/* Floating Dark Navy Navbar */}
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto max-w-[1240px] rounded-2xl bg-[#102C3A] px-4 py-3 text-white shadow-[0_8px_24px_-8px_rgba(16,44,58,0.18)] sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link href="#home" className="shrink-0">
              <MediVoiceLogo />
            </Link>

            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-7 text-[14px] font-medium text-white/85"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="transition-colors duration-150 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-2.5">
              <Link
                href="/auth?mode=signin"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                href="/auth?mode=signup"
                className="rounded-lg bg-[#167C80] px-4 py-2 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
              >
                Sign Up
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden rounded-lg border border-white/15 p-2 text-white hover:bg-white/10"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="mt-3 border-t border-white/10 pt-3 md:hidden">
              <div className="flex flex-col gap-2 text-[14px]">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2 py-1.5 text-white/85 hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="mt-2 flex items-center gap-2.5">
                  <Link
                    href="/auth?mode=signin"
                    className="flex-1 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-center font-medium text-white"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth?mode=signup"
                    className="flex-1 rounded-lg bg-[#167C80] px-4 py-2 text-center font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section id="home" className="px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto max-w-[820px] text-center">
              <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E3] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#102C3A]">
                  <Mic className="h-3.5 w-3.5 text-[#167C80]" strokeWidth={1.75} />
                  Real-Time Voice AI
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E3] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#102C3A]">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#167C80]"
                    strokeWidth={1.75}
                  />
                  Privacy-Focused Guidance
                </span>
              </div>

              <h1 className="font-heading text-[36px] leading-[42px] tracking-[-0.5px] font-bold text-[#102C3A] sm:text-[52px] sm:leading-[58px] lg:text-[64px] lg:leading-[72px] lg:tracking-[-1.5px]">
                Healthcare Conversations,
                <br />
                <span className="text-[#167C80]">Powered by Intelligence.</span>
              </h1>

              <p className="mx-auto mt-5 max-w-[630px] text-[16px] leading-[26px] text-[#53636C] sm:text-[17px] sm:leading-[28px]">
                Meet your intelligent healthcare companion. Talk naturally, share
                images, describe symptoms, and receive personalized AI-powered
                health guidance in real time.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth?mode=signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#167C80] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
                >
                  <Mic className="h-4 w-4" strokeWidth={1.75} />
                  Start Your Conversation
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#102C3A] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#193D4F]"
                >
                  Explore How It Works
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>

              <p className="mt-4 text-[13px] font-medium text-[#53636C]">
                Voice &bull; Text &bull; Image &mdash; One intelligent experience
              </p>
            </div>

            <div className="mt-12">
              <LandingConsolePreview />
            </div>

            {/* Trust Strip */}
            <div className="mx-auto mt-10 grid max-w-[1140px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_BAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl border border-[#DCE6E3] bg-white px-4 py-3.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF4F2] text-[#167C80]">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="text-[13.5px] font-semibold text-[#102C3A]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="border-t border-[#DCE6E3] bg-white px-4 py-16 sm:px-6 sm:py-24"
        >
          <div id="about" className="mx-auto max-w-[1240px]">
            <div className="mx-auto max-w-[700px] text-center">
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80]">
                WHAT MAKES MEDIVOICE DIFFERENT
              </div>
              <h2 className="mt-3 font-heading text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-[#102C3A] sm:text-[42px] sm:leading-[50px] sm:tracking-[-0.8px]">
                Healthcare support that understands more than words.
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#53636C]">
                Communicate naturally with an intelligent assistant that
                understands context across multiple forms of interaction.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* 01 — VOICE AI */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6 sm:p-8">
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80] tabular-nums">
                    01 &mdash; VOICE AI
                  </div>
                  <h3 className="mt-2 font-heading text-[24px] leading-[32px] font-bold text-[#102C3A]">
                    Speak Naturally
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C]">
                    Have natural voice conversations with an AI assistant that
                    listens, understands and responds in real time.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#DCE6E3] bg-white p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#004F52]">
                      <span className="h-2 w-2 rounded-full bg-[#167C80]" />
                      Voice Input Active
                    </span>
                    <span className="text-[11px] font-medium text-[#53636C] tabular-nums">
                      Real-time STT
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mb-3" aria-hidden="true">
                    {[12, 22, 16, 28, 20, 32, 24, 18, 26, 14, 22, 16].map(
                      (h, idx) => (
                        <span
                          key={idx}
                          style={{ height: `${h}px` }}
                          className="w-1.5 rounded-full bg-[#167C80]"
                        />
                      )
                    )}
                  </div>
                  <p className="text-[13.5px] leading-[20px] text-[#102C3A] italic">
                    &ldquo;My throat has felt scratchy since waking up...&rdquo;
                  </p>
                </div>
              </article>

              {/* 02 — SYMPTOM UNDERSTANDING */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6 sm:p-8">
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80] tabular-nums">
                    02 &mdash; SYMPTOM UNDERSTANDING
                  </div>
                  <h3 className="mt-2 font-heading text-[24px] leading-[32px] font-bold text-[#102C3A]">
                    Understand Your Symptoms
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C]">
                    Describe what you are experiencing and receive relevant
                    follow-up questions to better understand your concerns.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#DCE6E3] bg-white p-4">
                  <div className="text-[12px] font-semibold text-[#102C3A] mb-3">
                    Structured Follow-Up
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] p-3">
                      <div className="text-[11px] font-medium text-[#53636C]">
                        Onset &amp; duration
                      </div>
                      <div className="mt-1 text-[14px] font-semibold text-[#102C3A] tabular-nums">
                        3 days
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] p-3">
                      <div className="text-[11px] font-medium text-[#53636C]">
                        Associated fever
                      </div>
                      <div className="mt-1 text-[14px] font-semibold text-[#167C80]">
                        None reported
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* 03 — IMAGE UNDERSTANDING */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6 sm:p-8">
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80] tabular-nums">
                    03 &mdash; IMAGE UNDERSTANDING
                  </div>
                  <h3 className="mt-2 font-heading text-[24px] leading-[32px] font-bold text-[#102C3A]">
                    Share What You See
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C]">
                    Upload relevant images to provide additional context for
                    AI-assisted visual observations.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#DCE6E3] bg-white p-4 flex items-center gap-4">
                  <div className="h-16 w-20 shrink-0 rounded-xl border border-[#DCE6E3] bg-[#FFEEDD] flex items-center justify-center">
                    <Camera
                      className="h-6 w-6 text-[#D69A48]"
                      strokeWidth={1.75}
                    />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Visual Context Added
                    </div>
                    <div className="mt-1.5 text-[13px] font-medium text-[#53636C]">
                      Clear daylight photo &bull; Reviewed
                    </div>
                  </div>
                </div>
              </article>

              {/* 04 — MULTIMODAL INTELLIGENCE */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6 sm:p-8">
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80] tabular-nums">
                    04 &mdash; MULTIMODAL INTELLIGENCE
                  </div>
                  <h3 className="mt-2 font-heading text-[24px] leading-[32px] font-bold text-[#102C3A]">
                    Everything in One Conversation
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C]">
                    Combine voice, text and images in one continuous AI-powered
                    conversation.
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#DCE6E3] bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                      Voice
                    </span>
                    <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                      Image
                    </span>
                    <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                      Text
                    </span>
                    <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.6px] text-[#167C80]">
                      Unified Summary
                    </span>
                  </div>
                  <p className="text-[13px] leading-[20px] text-[#53636C]">
                    Combining your voice note and uploaded photo points toward
                    mild surface irritation. Monitor for 48 hours and consult a
                    clinician if it spreads.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto max-w-[680px] text-center">
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80]">
                A SIMPLE EXPERIENCE
              </div>
              <h2 className="mt-3 font-heading text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-[#102C3A] sm:text-[42px] sm:leading-[50px] sm:tracking-[-0.8px]">
                From conversation to clearer next steps.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-[#DCE6E3] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#102C3A] text-[12px] font-bold text-white tabular-nums">
                      {step.number}
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80]">
                      {step.eyebrow}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-[21px] leading-[28px] font-semibold text-[#102C3A]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[24px] text-[#53636C]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Behind the Experience / AI Technology */}
        <section
          id="ai-technology"
          className="border-t border-[#DCE6E3] bg-white px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto max-w-[740px] text-center">
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80]">
                BEHIND THE EXPERIENCE
              </div>
              <h2 className="mt-3 font-heading text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-[#102C3A] sm:text-[42px] sm:leading-[50px] sm:tracking-[-0.8px]">
                Intelligent systems. Thoughtful healthcare conversations.
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#53636C]">
                Powered by coordinated AI capabilities designed to understand
                context, retrieve knowledge and deliver more relevant
                responses.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TECH_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#DCE6E3] text-[#167C80]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-4 font-heading text-[17px] leading-[24px] font-semibold text-[#102C3A]">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[22px] text-[#53636C]">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Real-Time Pipeline Card */}
            <div className="mt-8 rounded-2xl border border-[#DCE6E3] bg-[#F7F9F8] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div className="font-heading text-[17px] font-semibold text-[#102C3A]">
                  Coordinated AI Reasoning
                </div>
                <span className="rounded-full bg-[#EAF4F2] px-3 py-1 text-[12px] font-semibold text-[#004F52]">
                  Real-Time Pipeline
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PIPELINE_STAGES.map((stage, idx) => (
                  <div
                    key={stage.title}
                    className="rounded-xl border border-[#DCE6E3] bg-white p-4"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C] tabular-nums">
                      <span>Stage 0{idx + 1}</span>
                      <span className="rounded-full bg-[#EAF4F2] px-2 py-0.5 text-[#167C80]">
                        {stage.status}
                      </span>
                    </div>
                    <div className="mt-2.5 font-heading text-[15px] font-semibold text-[#102C3A]">
                      {stage.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trust & Responsibility Section */}
        <section className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto max-w-[720px] text-center">
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#167C80]">
                TRUST &amp; RESPONSIBILITY
              </div>
              <h2 className="mt-3 font-heading text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-[#102C3A] sm:text-[42px] sm:leading-[50px] sm:tracking-[-0.8px]">
                Technology that puts people first.
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#53636C]">
                MediVoice AI is built to support clearer health conversations
                while respecting clinical boundaries and your privacy.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {TRUST_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-[#DCE6E3] bg-white p-6 sm:p-7"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F2] text-[#167C80]">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <h3 className="font-heading text-[18px] leading-[26px] font-semibold text-[#102C3A]">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-[15px] leading-[24px] text-[#53636C]">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-[#D69A48]/40 bg-[#FFEEDD]/60 px-5 py-4 text-center">
              <p className="text-[14px] leading-[22px] font-medium text-[#462A00]">
                AI-generated information from MediVoice AI is for informational
                support only. It is not a medical diagnosis or a substitute for
                qualified healthcare professionals.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="mx-auto max-w-[1240px] rounded-2xl bg-[#102C3A] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-[660px] font-heading text-[28px] leading-[36px] tracking-[-0.4px] font-bold sm:text-[38px] sm:leading-[46px]">
              Start a more intelligent health conversation.
            </h2>
            <p className="mx-auto mt-3 max-w-[560px] text-[16px] leading-[26px] text-white/80">
              Experience a new way to communicate with AI-powered healthcare
              assistance.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth?mode=signup"
                className="rounded-lg bg-[#167C80] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
              >
                Get Started
              </Link>
              <a
                href="#features"
                className="rounded-lg border border-white/25 bg-white/5 px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-white/10"
              >
                Explore Features
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DCE6E3] bg-white px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <MediVoiceLogo theme="light" />
              <p className="mt-3 max-w-[340px] text-[14px] leading-[22px] text-[#53636C]">
                Multimodal AI healthcare assistance designed for calm,
                context-aware conversations through voice, text, and images.
              </p>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#102C3A]">
                PRODUCT
              </div>
              <nav
                aria-label="Footer product"
                className="mt-3 flex flex-col gap-2 text-[14px] text-[#53636C]"
              >
                <a href="#about" className="hover:text-[#167C80]">
                  About
                </a>
                <a href="#features" className="hover:text-[#167C80]">
                  Features
                </a>
                <a href="#how-it-works" className="hover:text-[#167C80]">
                  How It Works
                </a>
                <a href="#ai-technology" className="hover:text-[#167C80]">
                  AI Technology
                </a>
              </nav>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#102C3A]">
                COMPANY &amp; LEGAL
              </div>
              <nav
                aria-label="Footer legal"
                className="mt-3 flex flex-col gap-2 text-[14px] text-[#53636C]"
              >
                <Link href="/help-support" className="hover:text-[#167C80]">
                  Contact
                </Link>
                <Link href="/settings-privacy" className="hover:text-[#167C80]">
                  Privacy Policy
                </Link>
                <Link href="/settings-privacy" className="hover:text-[#167C80]">
                  Terms of Service
                </Link>
              </nav>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#DCE6E3] pt-6 text-[13px] text-[#53636C] sm:flex-row sm:items-center">
            <p>&copy; 2026 MediVoice AI. All rights reserved.</p>
            <p>
              Informational support only &mdash; not a substitute for
              professional medical care.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
