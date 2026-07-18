import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Task } from "./models/Task.js";
import { generateText, parseJson } from "./openai.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is missing. Add it to .env before using database routes.");
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}


app.get("/api/health", (_, res) => res.json({ ok: true }));

app.get("/api/tasks", async (_, res, next) => {
  try {
    const tasks = await Task.find().sort({ aiPriority: -1, createdAt: -1 });
    res.json(tasks);
  } catch (error) { next(error); }
});

app.post("/api/tasks", async (req, res, next) => {
  try {
    const { title, description = "", dueDate } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: "Title is required." });

    const raw = await generateText(
      'You prioritize work tasks. Return only valid JSON: {"priority":1-5,"reason":"one sentence"}.',
      `Title: ${title}\nDescription: ${description}\nDue date: ${dueDate || "not provided"}`
    );
    const ai = parseJson(raw);
    const task = await Task.create({
      title, description, dueDate: dueDate || undefined,
      aiPriority: Math.max(1, Math.min(5, Number(ai.priority) || 3)),
      aiReason: String(ai.reason || "Priority estimated from the provided context.")
    });
    res.status(201).json(task);
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: error.message || "Server error" });
});

const port = process.env.PORT || 5000;
connectDatabase()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch(error => { console.error(error); process.exit(1); });
