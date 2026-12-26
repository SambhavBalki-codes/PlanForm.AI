import express from "express";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const google = new OAuth2Client();

router.post("/google", async (req, res) => {
  let profile;
  try {
    const ticket = await google.verifyIdToken({
      idToken: req.body?.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    profile = ticket.getPayload();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Google sign-in failed" });
  }

  const user = await User.findOneAndUpdate(
    { googleId: profile.sub },
    { email: profile.email, name: profile.name, picture: profile.picture },
    { upsert: true, returnDocument: "after" },
  );

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({ success: true, token, user });
});

router.get("/me", requireAuth, async (req, res) => {
  res.json({ success: true, user: await User.findById(req.userId) });
});

export default router;
