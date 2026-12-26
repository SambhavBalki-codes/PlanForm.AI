import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import Analysis from "../models/Analysis.js";
import { requireAuth } from "../middleware/auth.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, fieldSize: 5 * 1024 * 1024 },
});

const router = express.Router();
router.use(requireAuth);

router.param("id", (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(404).json({ success: false }),
);

router.post("/", upload.single("image"), async (req, res) => {
  if (!req.file || !req.body.result) {
    return res.status(400).json({ success: false, message: "Image and result are required" });
  }
  const result = JSON.parse(req.body.result);
  const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
  let image;
  try {
    image = await cloudinary.uploader.upload(dataUri, { folder: `planform/${req.userId}` });
  } catch (error) {
    console.error("Cloudinary upload failed:", error.http_code, error.message);
    return res.status(502).json({ success: false, message: "Image upload failed" });
  }

  const saved = await Analysis.create({
    user: req.userId,
    name: req.body.name || undefined,
    imageUrl: image.secure_url,
    publicId: image.public_id,
    result,
  });
  res.status(201).json({ success: true, id: saved.id });
});

router.get("/", async (req, res) => {
  const analyses = await Analysis.find({ user: req.userId })
    .select("name imageUrl createdAt")
    .sort({ createdAt: -1 });
  res.json({ success: true, analyses });
});

router.get("/:id", async (req, res) => {
  const analysis = await Analysis.findOne({ _id: req.params.id, user: req.userId });
  if (!analysis) return res.status(404).json({ success: false });
  res.json({ success: true, analysis });
});

router.patch("/:id", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name) {
    return res.status(400).json({ success: false, message: "A plan name is required." });
  }
  if (name.length > 100) {
    return res.status(400).json({ success: false, message: "Plan names must be 100 characters or fewer." });
  }

  const analysis = await Analysis.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { $set: { name } },
    { new: true, runValidators: true },
  ).select("_id name");
  if (!analysis) return res.status(404).json({ success: false });
  res.json({ success: true, analysis });
});

router.delete("/:id", async (req, res) => {
  const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!analysis) return res.status(404).json({ success: false });
  await cloudinary.uploader.destroy(analysis.publicId);
  res.json({ success: true });
});

export default router;