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
  return copy.sort(byNewest);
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
