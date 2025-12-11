// backend/routes/EventActions.js
import express from "express";

const router = express.Router();

// Example route: GET /events
router.get("/", (req, res) => {
  res.json({ message: "Events endpoint is working ✨" });
});

// You can add more routes here:
// router.post("/", (req, res) => { ... });

export default router;