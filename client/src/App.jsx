import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const response = await fetch(`${API}/tasks`);
      setTasks(await response.json());
    } catch {
      setError("Could not load tasks. Is the API running?");
    }
  }

  useEffect(() => { loadTasks(); }, []);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed");
      setForm({ title: "", description: "", dueDate: "" });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="eyebrow">MERN + OpenAI MVP</div>
        <h1>AI Task Manager</h1>
        <p className="lead">Create a task and let the backend assign a priority score with a short explanation.</p>
      </header>

      <div className="grid">
        <form className="card" onSubmit={submit}>
          <h2>New task</h2>
          <label>Title<input required value={form.title} onChange={e => setForm({...form, title:e.target.value})} /></label>
          <label>Description<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} /></label>
          <label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate:e.target.value})} /></label>
          <button disabled={loading}>{loading ? "Prioritizing..." : "Create and prioritize"}</button>
          {error && <p className="error">{error}</p>}
        </form>

        <section className="card">
          <h2>Prioritized tasks</h2>
          {!tasks.length && <p className="muted">No tasks yet.</p>}
          {tasks.map(task => (
            <article className="item" key={task._id}>
              <div className="row">
                <strong>{task.title}</strong>
                <span className="badge">Priority {task.aiPriority}/5</span>
              </div>
              <p>{task.description}</p>
              <p className="muted">{task.aiReason}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
