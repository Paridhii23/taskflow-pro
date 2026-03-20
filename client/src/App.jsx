import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setPageLoading(true);
      const res = await fetch(`${API_URL}/api/tasks`);
      const data = await res.json();
      setTasks(data);
    } catch {
      setError("Failed to load tasks");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 2000);
  };

  const showError = (text) => {
    setError(text);
    setTimeout(() => setError(""), 2500);
  };

  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      showError("Title is required");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          description
        })
      });

      const data = await res.json();

      if (!res.ok) {
        showError(data.message || "Failed to create task");
        return;
      }

      setTitle("");
      setDescription("");
      showMessage("Task created successfully");
      fetchTasks();
    } catch {
      showError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      const res = await fetch(`${API_URL}/api/tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: task.status === "completed" ? "pending" : "completed"
        })
      });

      const data = await res.json();

      if (!res.ok) {
        showError(data.message || "Failed to update task");
        return;
      }

      showMessage("Task updated");
      fetchTasks();
    } catch {
      showError("Something went wrong");
    }
  };

  const deleteTask = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!res.ok) {
        showError(data.message || "Failed to delete task");
        return;
      }

      showMessage("Task deleted");
      fetchTasks();
    } catch {
      showError("Something went wrong");
    }
  };

  return (
    <div className="app">
      <div className="overlay" />
      <div className="container">
        <header className="hero">
          <h1>TaskFlow Pro</h1>
          <p>Organize work with a clean full-stack task manager</p>
        </header>

        <section className="form-card">
          <form onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Task"}
            </button>
          </form>
          {message && <p className="success">{message}</p>}
          {error && <p className="error">{error}</p>}
        </section>

        <section className="tasks-section">
          {pageLoading ? (
            <div className="empty-card">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-card">No tasks yet. Add your first task.</div>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <div className="task-card" key={task.id}>
                  <div>
                    <h3 className={task.status === "completed" ? "completed-text" : ""}>
                      {task.title}
                    </h3>
                    <p>{task.description || "No description added."}</p>
                    <span className={`badge ${task.status}`}>{task.status}</span>
                    <div className="meta">
                      Created: {new Date(task.created_at).toLocaleString()}
                    </div>
                  </div>

                  <div className="actions">
                    <button
                      className="complete-btn"
                      onClick={() => toggleTask(task)}
                    >
                      {task.status === "completed" ? "Mark Pending" : "Mark Complete"}
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;