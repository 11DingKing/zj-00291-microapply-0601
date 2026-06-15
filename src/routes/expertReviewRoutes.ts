import { Router } from "express";
import * as expertReviewController from "../controllers/expertReviewController";

const router = Router();

router.get("/", expertReviewController.getAllSessions);
router.post("/micromajor/:microMajorId", expertReviewController.createSession);
router.get(
  "/micromajor/:microMajorId",
  expertReviewController.getSessionsByMicroMajor,
);

router
  .route("/:id")
  .get(expertReviewController.getSession)
  .put(expertReviewController.updateSession)
  .delete(expertReviewController.deleteSession);

router.post("/:id/experts", expertReviewController.addExpertsToSession);
router.delete(
  "/:id/experts/:expertId",
  expertReviewController.removeExpertFromSession,
);
router.put(
  "/:id/experts/:expertId/weight",
  expertReviewController.updateExpertWeight,
);

router.post("/:id/start", expertReviewController.startSession);
router.post("/:id/experts/:expertId/score", expertReviewController.submitScore);
router.post("/:id/complete", expertReviewController.completeSession);

export default router;
