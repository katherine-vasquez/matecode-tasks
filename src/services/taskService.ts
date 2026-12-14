import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import type { NewTaskOptions, Task } from "../types/task";

const tasksCollection = collection(db, "tasks");

export function subscribeToTasks(
  userId: string,
  callback: (tasks: Task[]) => void,
  onError?: (error: Error) => void
) {
  const q = query(tasksCollection, where("userId", "==", userId));

  return onSnapshot(
    q,
    (snapshot) => {
    const tasks: Task[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId,
        title: data.title,
        description: data.description,
        completed: data.completed,
        createdAt: data.createdAt,
        priority: data.priority,
        dueDate: data.dueDate,
        order: data.order,
      };
    });
    callback(tasks);
    },
    (error) => onError?.(error)
  );
}

export async function createTask(
  userId: string,
  title: string,
  description: string,
  options: NewTaskOptions = {}
) {
  await addDoc(tasksCollection, {
    userId,
    title,
    description,
    completed: false,
    createdAt: Timestamp.now().toMillis(),
    priority: options.priority ?? "media",
    // Firestore no acepta undefined: solo se guarda si hay fecha.
    ...(options.dueDate ? { dueDate: options.dueDate } : {}),
  });
}

export async function updateTask(taskId: string, updates: Partial<Task>) {
  const taskRef = doc(db, "tasks", taskId);
  await updateDoc(taskRef, updates);
}

export async function deleteTask(taskId: string) {
  const taskRef = doc(db, "tasks", taskId);
  await deleteDoc(taskRef);
}

export async function toggleTaskCompleted(taskId: string, completed: boolean) {
  await updateTask(taskId, { completed: !completed });
}

export async function saveTaskOrder(updates: { id: string; order: number }[]) {
  const batch = writeBatch(db);
  updates.forEach(({ id, order }) => {
    batch.update(doc(db, "tasks", id), { order });
  });
  await batch.commit();
}
