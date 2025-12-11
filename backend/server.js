import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import profileRoutes from "./routes/profileRoutes.js";
import AuthRoutes from "./routes/AuthRoutes.js";
import { getUserById } from "./database/database.js";
import eventsRoutes from "./routes/eventsRoutes.js";
import SearchRoutes from "./routes/SearchRoutes.js";
import postRoutes from "./routes/postRoutes.js";
// import EventActions from "./routes/EventActions.js";



import EventActions from "./routes/EventActions.js"; 

// Load environment variables from .env file
dotenv.config();

const PORT = process.env.PORT || 4000;
const app = express();

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());

// Serve uploaded files (event images)
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

app.use("/search", SearchRoutes);
// app.use("/event", EventActions);

// Route mounting
app.use("/api/profile", profileRoutes);
app.use("/api/auth", AuthRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/posts", postRoutes); 


// ---------- Example user route ----------
app.get("/users/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error("❌ Server error:", err.stack);
  res.status(500).send("Internal Server Error");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(
    `📦 Environment loaded: ${process.env.NODE_ENV || "development"}`
  );
  console.log(
    `📧 Email configured for: ${
      process.env.EMAIL_USER ? process.env.EMAIL_USER : "No email configured!"
    }`
  );
});
