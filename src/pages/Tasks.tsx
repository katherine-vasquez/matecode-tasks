import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useTasks } from "../hooks/useTasks";
import { logoutUser } from "../services/authService";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import TaskFilterBar from "../components/TaskFilterBar";
import { filterTasks, getTaskCounts } from "../utils/taskFilters";
import SortSelect from "../components/SortSelect";
import { sortTasks, reorderTasks } from "../utils/taskSort";
import { saveTaskOrder } from "../services/taskService";
import type { SortMode, TaskFilter } from "../types/task";

type EmailStatus = { kind: "success" | "error"; text: string } | null;

export default function Tasks() {
  const { user } = useAuth();
  const { tasks, loading } = useTasks();
  const [sending, setSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>(null);
  const [filter, setFilter] = useState<TaskFilter>("all");

  const [sortMode, setSortMode] = useState<SortMode>("manual");

  const visibleTasks = sortTasks(filterTasks(tasks, filter), sortMode);
  const counts = getTaskCounts(tasks);

  async function handleReorder(activeId: string, overId: string) {
    const updates = reorderTasks(visibleTasks, activeId, overId);
    if (updates.length === 0) return;
    try {
      await saveTaskOrder(updates);
    } catch {
      setEmailStatus({
        kind: "error",
        text: "No se pudo guardar el nuevo orden. Intentá de nuevo.",
      });
    }
  }

  async function handleSendSummary() {
    if (!user?.email) return;

    setSending(true);
    setEmailStatus(null);

    try {
      const response = await fetch("/api/send-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toEmail: user.email, tasks }),
      });

      if (!response.ok) {
        throw new Error("Error en el envío");
      }

      setEmailStatus({ kind: "success", text: "Resumen enviado correctamente." });
    } catch {
      setEmailStatus({
        kind: "error",
        text: "No se pudo enviar el resumen. Intentá de nuevo.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Mis tareas</h1>
          <p className="text-muted">Sesión iniciada como: {user?.email}</p>
        </div>
        <button className="btn btn--secondary" onClick={() => logoutUser()}>
          Cerrar sesión
        </button>
      </header>

      <TodoForm />

      <section className="tasks-section">
        {loading ? (
          <p className="loading">Cargando tareas...</p>
        ) : (
          <>
            <div className="toolbar">
              <TaskFilterBar value={filter} counts={counts} onChange={setFilter} />
              <SortSelect value={sortMode} onChange={setSortMode} />
            </div>
            <TodoList
              tasks={visibleTasks}
              draggable={sortMode === "manual"}
              onReorder={handleReorder}
              emptyMessage={
                tasks.length > 0 ? "No hay tareas con este filtro." : undefined
              }
            />
          </>
        )}
      </section>

      <section className="card">
        <h2>Resumen por email</h2>
        <p className="text-muted" style={{ marginBottom: 12 }}>
          Te enviamos el estado de todas tus tareas a tu correo.
        </p>
        <button
          className="btn btn--primary"
          onClick={handleSendSummary}
          disabled={sending || tasks.length === 0}
        >
          {sending ? "Enviando..." : "Enviar resumen por email"}
        </button>
        {emailStatus && (
          <p
            className={`message message--${emailStatus.kind}`}
            role="status"
            style={{ marginTop: 12 }}
          >
            {emailStatus.text}
          </p>
        )}
      </section>
    </div>
  );
}
