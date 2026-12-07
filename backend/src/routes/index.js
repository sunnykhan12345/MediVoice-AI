import { Router } from "express";
import authRoutes from "./authRoutes.js";
import familyRoutes from "./familyRoutes.js";
import onboardingRoutes from "./onboardingRoutes.js";
import publicRoutes from "./publicRoutes.js";
import settingsRoutes from "./settingsRoutes.js";

const v1Router = Router();

v1Router.use("/public", publicRoutes);
v1Router.use("/auth", authRoutes);
v1Router.use("/onboarding", onboardingRoutes);
v1Router.use("/me", settingsRoutes);
v1Router.use("/family", familyRoutes);

export default v1Router;
