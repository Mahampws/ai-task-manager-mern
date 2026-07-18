import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  dueDate: Date,
  status: { type: String, enum: ["todo", "doing", "done"], default: "todo" },
  aiPriority: { type: Number, min: 1, max: 5, required: true },
  aiReason: { type: String, required: true }
}, { timestamps: true });

export const Task = mongoose.model("Task", taskSchema);
