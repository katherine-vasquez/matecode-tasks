import { useState, type FormEvent } from "react";
import { createTask } from "../services/taskService";
import { useAuth } from "../hooks/useAuth";
import type { TaskPriority } from "../types/task";

export default function TodoForm() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("media");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("El título es obligatorio.");
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await createTask(user.uid, title.trim(), description.trim(), {
        priority,
        dueDate: dueDate || undefined,
      });
      setTitle("");
      setDescription("");
      setPriority("media");
      setDueDate("");
    } catch {
      setError("No se pudo crear la tarea. Intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card form">
      <h2>Nueva tarea</h2>
      <div className="field">
        <label htmlFor="title">Título</label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="description">Descripción</label>
        <input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="priority">Prioridad</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="dueDate">Fecha de vencimiento</label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>
      {error && (
        <p className="message message--error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn--primary" disabled={saving}>
        {saving ? "Guardando..." : "Agregar tarea"}
      </button>
    </form>
  );
}
