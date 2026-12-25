import express from "express"; import { requireAuth } from "../middleware/auth.js";
import {
  analyzeFloorPlan,
  analyzeFloorPlanStream,
  chatWithAssistant,
} from "../controllers/pipelineController.js";
import { upload } from "../config/multer.js";

const router = express.Router(); router.use(requireAuth);

router.post("/analyze", upload.single("floorPlan"), analyzeFloorPlan);
router.post(
  "/analyze/stream",
  upload.single("floorPlan"),
  analyzeFloorPlanStream,
);
router.post("/chat", chatWithAssistant);

export default router;
