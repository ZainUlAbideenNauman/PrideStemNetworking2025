import express from "express";
import multer from "multer";
import db from "../database/database.js";

const router = express.Router();

// Store uploads under /uploads (matches server.js static route)
const upload = multer({ dest: "uploads/" });

// ========== GET /api/events  - list all events ==========
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `
      SELECT 
        id,
        title,
        start_date AS date,
        start_time AS time,
        end_date,
        end_time,
        location,
        description,
        link,
        tags,
        image_path,
        image_mime,
        created_by,
        created_at
      FROM events
      ORDER BY date ASC, time ASC
      `
    );

    res.status(200).json(rows);
  } catch (err) {
    next(err);
  }
});

// ========== GET /api/events/:id  - single event ==========
router.get("/:id", async (req, res, next) => {
  try {
    const eventId = req.params.id;

    const [rows] = await db.execute(
      `
      SELECT 
        id,
        title,
        start_date,
        start_time,
        end_date,
        end_time,
        location,
        description,
        link,
        tags,
        image_path,
        image_mime,
        created_by,
        created_at
      FROM events
      WHERE id = ?
      LIMIT 1
      `,
      [eventId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// Accepts optional image files under the "files" field in FormData
router.post("/", upload.array("files"), async (req, res, next) => {
  try {
    const {
      title,
      start_date,
      start_time,
      end_date,
      end_time,
      location,
      description,
      links,   // from frontend FormData
      tags,
      created_by,
    } = req.body;

    if (
      !title ||
      !start_date ||
      !start_time ||
      !end_date ||
      !end_time ||
      !location ||
      !description ||
      !created_by
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const primaryFile = (req.files && req.files[0]) || null;
    const imagePath = primaryFile ? primaryFile.filename : null;
    const imageMime = primaryFile ? primaryFile.mimetype : null;

    const linkValue = links || "";

    const [result] = await db.query(
      `
      INSERT INTO events
        (title,
         start_date,
         start_time,
         end_date,
         end_time,
         location,
         description,
         link,
         tags,
         image_path,
         image_mime,
         created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        start_date,
        start_time,
        end_date,
        end_time,
        location,
        description,
        linkValue,
        tags || "",
        imagePath,
        imageMime,
        created_by,
      ]
    );

    res.status(201).json({
      success: true,
      eventId: result.insertId,
      message: "Event created successfully",
    });
  } catch (err) {
    next(err);
  }
});

export default router;
