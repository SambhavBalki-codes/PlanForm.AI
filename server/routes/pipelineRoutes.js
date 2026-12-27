import fs from "fs"; import express from "express"; import { requireAuth } from "../middleware/auth.js";
import {
  analyzeFloorPlan,
  analyzeFloorPlanStream,
  chatWithAssistant,
} from "../controllers/pipelineController.js";
import { upload } from "../config/multer.js";

// Delete the uploaded image once the response is finished
const removeUpload = (req, res, next) => {
  res.on("close", () => req.file && fs.unlink(req.file.path, () => {}));
  next();
};

const router = express.Router(); router.use(requireAuth);

router.post("/analyze", upload.single("floorPlan"), removeUpload, analyzeFloorPlan);
router.post(
  "/analyze/stream",
  upload.single("floorPlan"), removeUpload,
  analyzeFloorPlanStream,
);
router.post("/chat", chatWithAssistant);

export default router;
