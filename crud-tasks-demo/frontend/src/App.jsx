import { useEffect, useState } from "react";

const API_URL = "http://localhost:5001/api/tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load persisted tasks on page load / refresh
  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const res = await fetch(API_URL);
      const json = await res.json();
      setTasks(json.data || []);
    } catch {
      setError("Could not connect to server.");
    }
  }

  // Client-side validation (matches backend)
  function validateForm() {
    const trimmed = title.trim();
    if (!trimmed) return "Task title is required.";
    if (trimmed.length < 3) return "Title must be at least 3 characters.";
    if (trimmed.length > 60) return "Title cannot exceed 60 characters.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), priority }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Something went wrong.");
        return;
      }

      setTitle("");
      setPriority("Medium");
      setEditingId(null);
      await fetchTasks();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleComplete(task) {
    try {
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      if (res.ok) await fetchTasks();
    } catch {
      setError("Failed to update task.");
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (editingId === id) {
          setEditingId(null);
          setTitle("");
          setPriority("Medium");
        }
        await fetchTasks();
      }
    } catch {
      setError("Failed to delete task.");
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setPriority(task.priority);
    setError("");
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Task Manager (CRUD + Validation + Persistence)</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          type="text"
          placeholder="Enter task title (3-60 chars)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          style={{ padding: 8 }}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : editingId ? "Update" : "Add"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setTitle("");
              setPriority("Medium");
              setError("");
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: "crimson", margin: "4px 0 12px" }}>{error}</p>}

      <ul style={{ listStyle: "none", padding: 0, marginTop: 16 }}>
        {tasks.length === 0 ? (
          <li style={{ color: "#666" }}>No tasks yet. Add one above!</li>
        ) : (
          tasks.map((task) => (
            <li
              key={task.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 12px",
                border: "1px solid #ddd",
                borderRadius: 6,
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleComplete(task)}
                />
                <span
                  style={{
                    textDecoration: task.completed ? "line-through" : "none",
                    color: task.completed ? "#777" : "#111",
                  }}
                >
                  {task.title}
                </span>
                <small style={{ color: "#555" }}>({task.priority})</small>
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" onClick={() => startEdit(task)}>
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(task.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}