const express = require("express");
const pool = require("../db");
const router = express.Router();

// TEMPORARY: replaced by req.user.id in Step 5
const getUserId = (req) => 1;

// Catches errors from async handlers and returns a 500
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  });

const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
};

// GET all notes
router.get("/", wrap(async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, title, content FROM notes WHERE user_id = $1 ORDER BY id",
    [getUserId(req)]
  );
  res.json(rows);
}));

// GET one note
router.get("/:id", wrap(async (req, res) => {
  const id = toId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Note not found" });
  const { rows } = await pool.query(
    "SELECT id, title, content FROM notes WHERE id = $1 AND user_id = $2",
    [id, getUserId(req)]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Note not found" });
  res.json(rows[0]);
}));

// POST create a note
router.post("/", wrap(async (req, res) => {
  const { title, content = "" } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const { rows } = await pool.query(
    "INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING id, title, content",
    [getUserId(req), title.trim(), content]
  );
  res.status(201).json(rows[0]);
}));

// PUT update a note's title
router.put("/:id", wrap(async (req, res) => {
  const id = toId(req.params.id);
  const { title } = req.body;
  if (id === null) return res.status(404).json({ error: "Note not found" });
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const { rows } = await pool.query(
    `UPDATE notes SET title = $1, updated_at = NOW()
     WHERE id = $2 AND user_id = $3
     RETURNING id, title, content`,
    [title.trim(), id, getUserId(req)]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Note not found" });
  res.json(rows[0]);
}));

// DELETE a note
router.delete("/:id", wrap(async (req, res) => {
  const id = toId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Note not found" });
  const { rowCount } = await pool.query(
    "DELETE FROM notes WHERE id = $1 AND user_id = $2",
    [id, getUserId(req)]
  );
  if (rowCount === 0) return res.status(404).json({ error: "Note not found" });
  res.json({ message: "Note deleted successfully" });
}));

module.exports = router;