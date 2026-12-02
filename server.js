const cors = require("cors");

require("dotenv").config();
const express = require("express");
const app = express();

app.use(cors());
app.use(express.json());

let notes = [];
let nextId = 1; 

// GET all notes
app.get("/api/notes", (req, res) => {
  res.json(notes);
});

// POST a new note
app.post("/api/notes", (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }
  const note = { id: nextId++, title };
  notes.push(note);
  res.status(201).json(note);
});

// DELETE a note
app.delete("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = notes.some((n) => n.id === id);
  if (!exists) {
    return res.status(404).json({ error: "Note not found" });
  }
  notes = notes.filter((n) => n.id !== id);
  res.status(200).json({ message: "Note deleted successfully" });
});


// GET a single note
app.get("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});
app.put("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const { title } = req.body;
  const note = notes.find((n) => n.id === id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  if (!title) return res.status(400).json({ error: "Title is required" });
  note.title = title;
  res.json(note);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));