import { Router } from "express";
import {
  allergiesCrud,
  appointmentsCrud,
  createShareLink,
  labsCrud,
  medicationsCrud,
  revokeShareLink,
  submitPreVisitIntake,
  toggleMedicationLog,
  updateVisitQuestions,
  vaccinationsCrud,
  visitsCrud,
} from "../controllers/clinicalController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

function createCrudRouter(handlers, extendFn = null) {
  const router = Router();
  router.use(requireAuth, attachFamilyProfile);

  router.get("/", handlers.list);
  router.post("/", handlers.create);
  router.get("/:id", handlers.getById);
  router.patch("/:id", handlers.updateById);
  router.delete("/:id", handlers.deleteById);

  if (extendFn) extendFn(router);
  return router;
}

export const medicationRoutes = createCrudRouter(medicationsCrud, (router) => {
  router.patch("/:id/log", toggleMedicationLog);
});

export const labResultRoutes = createCrudRouter(labsCrud);
export const allergyRoutes = createCrudRouter(allergiesCrud);
export const vaccinationRoutes = createCrudRouter(vaccinationsCrud);

export const appointmentRoutes = createCrudRouter(appointmentsCrud, (router) => {
  router.put("/:id/intake", submitPreVisitIntake);
});

export const visitSummaryRoutes = createCrudRouter(visitsCrud, (router) => {
  router.patch("/:visitId/questions", updateVisitQuestions);
  router.post("/:visitId/share-links", createShareLink);
  router.delete("/:visitId/share-links/:linkId", revokeShareLink);
});
