import { Router } from "express";
import aiRoutes from "./aiRoutes.js";
import authRoutes from "./authRoutes.js";
import {
  allergyRoutes,
  appointmentRoutes,
  labResultRoutes,
  medicationRoutes,
  vaccinationRoutes,
  visitSummaryRoutes,
} from "./clinicalRoutes.js";
import familyRoutes from "./familyRoutes.js";
import knowledgeRoutes from "./knowledgeRoutes.js";
import onboardingRoutes from "./onboardingRoutes.js";
import publicRoutes from "./publicRoutes.js";
import settingsRoutes from "./settingsRoutes.js";
import telehealthRoutes from "./telehealthRoutes.js";
import { documentRoutes, visualCheckRoutes } from "./vaultRoutes.js";

const v1Router = Router();

// Phase 1 — Core Auth, Onboarding, Settings & Family Profiles
v1Router.use("/public", publicRoutes);
v1Router.use("/auth", authRoutes);
v1Router.use("/onboarding", onboardingRoutes);
v1Router.use("/me", settingsRoutes);
v1Router.use("/family", familyRoutes);

// Phase 2 — Encrypted Visual Check & Document Vault + Clinical CRUD
v1Router.use("/ai/visual-check", visualCheckRoutes);
v1Router.use("/documents", documentRoutes);
v1Router.use("/medications", medicationRoutes);
v1Router.use("/labs/results", labResultRoutes);
v1Router.use("/allergies", allergyRoutes);
v1Router.use("/immunizations", vaccinationRoutes);
v1Router.use("/appointments", appointmentRoutes);
v1Router.use("/visits", visitSummaryRoutes);

// Phase 3 — LangGraph AI Agent, Visual Analysis & RAG Knowledge
v1Router.use("/ai", aiRoutes);
v1Router.use("/knowledge", knowledgeRoutes);

// Phase 4 — Telehealth WebRTC Room Tokens & Sessions
v1Router.use("/telehealth", telehealthRoutes);

export default v1Router;
