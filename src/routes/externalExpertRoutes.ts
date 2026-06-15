import { Router } from "express";
import * as externalExpertController from "../controllers/externalExpertController";

const router = Router();

router
  .route("/")
  .get(externalExpertController.getExperts)
  .post(externalExpertController.createExpert);

router
  .route("/:id")
  .get(externalExpertController.getExpert)
  .put(externalExpertController.updateExpert)
  .delete(externalExpertController.deleteExpert);

export default router;
