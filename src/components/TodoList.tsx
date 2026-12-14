import { useState, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task, TaskPriority } from "../types/task";
import { getPriority, isOverdue, todayISO } from "../utils/taskSort";
import { deleteTask, toggleTaskCompleted, updateTask } from "../services/taskService";

interface TodoListProps {
  tasks: Task[];
  emptyMessage?: string;
  draggable?: boolean;
  onReorder?: (activeId: string, overId: string) => void;
}

function TaskLi({
  id,
  draggable,
  children,
}: {
  id: string;
  draggable: boolean;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled: !draggable });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card task-item${draggable ? " task-item--draggable" : ""}${
        isDragging ? " task-item--dragging" : ""
      }`}
    >
      {draggable && (
        <button
          type="button"
          className="drag-handle"
          aria-label="Arrastrar para reordenar"
          {...attributes}
          {...listeners}
        >
          ⠿
        </button>
      )}
      <div className="task-item-body">{children}</div>
    </li>
  );
}

export default function TodoList({
  tasks,
  emptyMessage = "No tenés tareas todavía.",
  draggable = false,
  onReorder,
}: TodoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<TaskPriority>("media");
  const [editDueDate, setEditDueDate] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorder?.(String(active.id), String(over.id));
    }
  }

  if (tasks.length === 0) {
    return <p className="empty-state">{emptyMessage}</p>;
  }

  function startEditing(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(getPriority(task));
    setEditDueDate(task.dueDate ?? "");
  }

  async function saveEdit(taskId: string) {
    await updateTask(taskId, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      priority: editPriority,
      dueDate: editDueDate,
    });
    setEditingId(null);
  }

  const today = todayISO();

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
    <SortableContext
      items={tasks.map((t) => t.id)}
      strategy={verticalListSortingStrategy}
    >
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskLi key={task.id} id={task.id} draggable={draggable}>
          {editingId === task.id ? (
            <div className="task-edit">
              <input
                value={editTitle}
                aria-label="Título de la tarea"
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <input
                value={editDescription}
                aria-label="Descripción de la tarea"
                onChange={(e) => setEditDescription(e.target.value)}
              />
              <select
                value={editPriority}
                aria-label="Prioridad de la tarea"
                onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
              <input
                type="date"
                value={editDueDate}
                aria-label="Fecha de vencimiento de la tarea"
                onChange={(e) => setEditDueDate(e.target.value)}
              />
              <div className="task-actions">
                <button
                  className="btn btn--primary btn--small"
                  onClick={() => saveEdit(task.id)}
                >
                  Guardar
                </button>
                <button
                  className="btn btn--secondary btn--small"
                  onClick={() => setEditingId(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="task-row">
              <input
                type="checkbox"
                className="task-check"
                checked={task.completed}
                aria-label={`Marcar "${task.title}" como completada`}
                onChange={() => toggleTaskCompleted(task.id, task.completed)}
              />
              <div className="task-content">
                <strong
                  className={
                    task.completed ? "task-title task-title--done" : "task-title"
                  }
                >
                  {task.title}
                </strong>
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                <div className="task-meta">
                  <span className={`badge badge--${getPriority(task)}`}>
                    Prioridad {getPriority(task)}
                  </span>
                  {task.dueDate && (
                    <span
                      className={
                        isOverdue(task, today) ? "badge badge--overdue" : "badge"
                      }
                    >
                      {isOverdue(task, today) ? "Vencida: " : "Vence: "}
                      {task.dueDate}
                    </span>
                  )}
                </div>
              </div>
              <div className="task-actions">
                <button
                  className="btn btn--secondary btn--small"
                  onClick={() => startEditing(task)}
                >
                  Editar
                </button>
                <button
                  className="btn btn--danger btn--small"
                  onClick={() => deleteTask(task.id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          )}
        </TaskLi>
      ))}
    </ul>
    </SortableContext>
    </DndContext>
  );
}
