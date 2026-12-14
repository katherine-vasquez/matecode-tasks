import { describe, it, expect } from "vitest";
import { sortTasks, isOverdue, getPriority, todayISO, reorderTasks } from "./taskSort";
import type { Task } from "../types/task";

const make = (id: string, extra: Partial<Task> = {}): Task => ({
  id,
  userId: "u",
  title: id,
  description: "",
  completed: false,
  createdAt: Number(id.replace(/\D/g, "")) || 1,
  ...extra,
});

describe("sortTasks", () => {
  it("modo manual: más recientes primero", () => {
    const r = sortTasks([make("t1"), make("t3"), make("t2")], "manual");
    expect(r.map((t) => t.id)).toEqual(["t3", "t2", "t1"]);
  });

  it("modo prioridad: alta, media, baja; desempata por fecha", () => {
    const tasks = [
      make("t1", { priority: "baja" }),
      make("t2", { priority: "alta", dueDate: "2027-01-10" }),
      make("t3", { priority: "alta", dueDate: "2027-01-05" }),
      make("t4"), // sin prioridad => media
    ];
    expect(sortTasks(tasks, "priority").map((t) => t.id)).toEqual([
      "t3",
      "t2",
      "t4",
      "t1",
    ]);
  });

  it("modo fecha: las tareas sin fecha quedan al final", () => {
    const tasks = [
      make("t1"),
      make("t2", { dueDate: "2027-02-01" }),
      make("t3", { dueDate: "2027-01-01" }),
    ];
    expect(sortTasks(tasks, "dueDate").map((t) => t.id)).toEqual([
      "t3",
      "t2",
      "t1",
    ]);
  });

  it("no modifica el arreglo original", () => {
    const tasks = [make("t1"), make("t2")];
    sortTasks(tasks, "manual");
    expect(tasks.map((t) => t.id)).toEqual(["t1", "t2"]);
  });

  it("maneja una lista vacía", () => {
    expect(sortTasks([], "priority")).toEqual([]);
  });
});

describe("helpers", () => {
  it("getPriority usa media por defecto en tareas antiguas", () => {
    expect(getPriority(make("t1"))).toBe("media");
  });

  it("isOverdue solo marca tareas pendientes con fecha pasada", () => {
    expect(isOverdue(make("t1", { dueDate: "2026-01-01" }), "2026-12-14")).toBe(true);
    expect(
      isOverdue(make("t1", { dueDate: "2026-01-01", completed: true }), "2026-12-14"),
    ).toBe(false);
    expect(isOverdue(make("t1", { dueDate: "2027-01-01" }), "2026-12-14")).toBe(false);
    expect(isOverdue(make("t1"), "2026-12-14")).toBe(false);
  });

  it("todayISO formatea YYYY-MM-DD", () => {
    expect(todayISO(new Date(2026, 11, 5))).toBe("2026-12-05");
  });
});

describe("orden manual (arrastrar y soltar)", () => {
  it("respeta el campo order cuando existe", () => {
    const tasks = [make("t1", { order: 2 }), make("t2", { order: 0 }), make("t3", { order: 1 })];
    expect(sortTasks(tasks, "manual").map((t) => t.id)).toEqual(["t2", "t3", "t1"]);
  });

  it("una tarea nueva (sin order) queda arriba de las ya ordenadas", () => {
    const tasks = [make("t1", { order: 0 }), make("t9")];
    expect(sortTasks(tasks, "manual").map((t) => t.id)).toEqual(["t9", "t1"]);
  });

  it("reorderTasks mueve una tarea y reutiliza las claves existentes", () => {
    const visible = sortTasks([make("t1"), make("t2"), make("t3")], "manual"); // t3,t2,t1
    const updates = reorderTasks(visible, "t3", "t1"); // t3 pasa al final
    const reordered = sortTasks(
      visible.map((t) => ({ ...t, order: updates.find((u) => u.id === t.id)?.order })),
      "manual",
    );
    expect(reordered.map((t) => t.id)).toEqual(["t2", "t1", "t3"]);
  });

  it("reorderTasks no hace nada si los ids no existen o son iguales", () => {
    const visible = [make("t1"), make("t2")];
    expect(reorderTasks(visible, "t1", "t1")).toEqual([]);
    expect(reorderTasks(visible, "x", "t2")).toEqual([]);
  });
});
