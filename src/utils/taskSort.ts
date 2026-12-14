import type { SortMode, Task, TaskPriority } from "../types/task";

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  alta: 0,
  media: 1,
  baja: 2,
};

export const DEFAULT_PRIORITY: TaskPriority = "media";

export function getPriority(task: Task): TaskPriority {
  return task.priority ?? DEFAULT_PRIORITY;
}

function byNewest(a: Task, b: Task) {
  return b.createdAt - a.createdAt;
}

// Clave de orden manual: si la tarea nunca se reordenó, equivale a "más reciente primero".
export function getOrderKey(task: Task): number {
  return task.order ?? -task.createdAt;
}

function byManualOrder(a: Task, b: Task) {
  return getOrderKey(a) - getOrderKey(b);
}

// Calcula los nuevos valores de `order` al mover una tarea sobre otra.
// Reutiliza las claves de las tareas visibles, así reordenar un subconjunto
// (por ejemplo, solo las pendientes) no altera la posición del resto.
export function reorderTasks(
  visible: Task[],
  activeId: string,
  overId: string,
): { id: string; order: number }[] {
  const from = visible.findIndex((t) => t.id === activeId);
  const to = visible.findIndex((t) => t.id === overId);
  if (from === -1 || to === -1 || from === to) return [];

  const keys = visible.map(getOrderKey);
  const moved = [...visible];
  const [item] = moved.splice(from, 1);
  moved.splice(to, 0, item);

  return moved.map((t, i) => ({ id: t.id, order: keys[i] }));
}

// Las tareas sin fecha van siempre al final.
function byDueDate(a: Task, b: Task) {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

export function sortTasks(tasks: Task[], mode: SortMode): Task[] {
  const copy = [...tasks];
  if (mode === "priority") {
    return copy.sort(
      (a, b) =>
        PRIORITY_WEIGHT[getPriority(a)] - PRIORITY_WEIGHT[getPriority(b)] ||
        byDueDate(a, b) ||
        byNewest(a, b),
    );
  }
  if (mode === "dueDate") {
    return copy.sort((a, b) => byDueDate(a, b) || byNewest(a, b));
  }
  return copy.sort(byManualOrder);
}

export function isOverdue(task: Task, today: string): boolean {
  return !task.completed && !!task.dueDate && task.dueDate < today;
}

export function todayISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
