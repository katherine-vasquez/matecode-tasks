export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}
export type TaskFilter = "all" | "pending" | "completed";
