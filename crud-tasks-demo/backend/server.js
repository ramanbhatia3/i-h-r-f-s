const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "tasks.json");

// Helper: read tasks from disk
function readTasks() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}

// Helper: write tasks to disk
function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// Helper: server-side validation
function validateTask(body) {
  const title = (body.title || "").trim();
  const priority = body.priority || "Medium";
  const allowedPriorities = ["Low", "Medium", "High"];

  if (!title) return { error: "Title is required." };
  if (title.length < 3) return { error: "Title must be at least 3 characters." };
  if (title.length > 60) return { error: "Title cannot exceed 60 characters." };
  if (!allowedPriorities.includes(priority)) {
    return { error: "Priority must be Low, Medium, or High." };
  }

  return { title, priority };
}

// READ: GET /api/tasks
app.get("/api/tasks", (req, res) => {
  res.status(200).json({ data: readTasks() });
});

// CREATE: POST /api/tasks
app.post("/api/tasks", (req, res) => {
  const validation = validateTask(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const tasks = readTasks();
  const newTask = {
    id: Date.now().toString(),
    title: validation.title,
    priority: validation.priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  writeTasks(tasks);
  res.status(201).json({ data: newTask });
});

// UPDATE: PUT /api/tasks/:id
app.put("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  // Allow toggling completed status without re-validating title
  const updatedTitle =
    req.body.title !== undefined ? req.body.title : tasks[index].title;
  const updatedPriority =
    req.body.priority !== undefined ? req.body.priority : tasks[index].priority;

  const validation = validateTask({
    title: updatedTitle,
    priority: updatedPriority,
  });
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  tasks[index] = {
    ...tasks[index],
    title: validation.title,
    priority: validation.priority,
    completed:
      typeof req.body.completed === "boolean"
        ? req.body.completed
        : tasks[index].completed,
  };

  writeTasks(tasks);
  res.status(200).json({ data: tasks[index] });
});

// DELETE: DELETE /api/tasks/:id
app.delete("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const filtered = tasks.filter((t) => t.id !== req.params.id);

  if (filtered.length === tasks.length) {
    return res.status(404).json({ error: "Task not found." });
  }

  writeTasks(filtered);
  res.status(200).json({ message: "Task deleted." });
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`CRUD Backend running at http://localhost:${PORT}`);
});