import type { Task, TaskFilter } from "../types/task";

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === "pending") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

export function getTaskCounts(tasks: Task[]): Record<TaskFilter, number> {
  const completed = tasks.filter((t) => t.completed).length;
  return {
    all: tasks.length,
    pending: tasks.length - completed,
    completed,
  };
}
