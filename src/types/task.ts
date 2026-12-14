export type TaskPriority = "alta" | "media" | "baja";

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
  // Opcionales: las tareas creadas antes de esta versión no los tienen.
  priority?: TaskPriority;
  dueDate?: string; // formato YYYY-MM-DD
  order?: number; // posición manual (arrastrar y soltar)
}

export interface NewTaskOptions {
  priority?: TaskPriority;
  dueDate?: string;
}

export type TaskFilter = "all" | "pending" | "completed";

export type SortMode = "manual" | "priority" | "dueDate";
