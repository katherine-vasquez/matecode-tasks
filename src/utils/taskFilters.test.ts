import { describe, it, expect } from "vitest";
import { filterTasks, getTaskCounts } from "./taskFilters";
import type { Task } from "../types/task";

const make = (id: string, completed: boolean): Task => ({
  id,
  userId: "u1",
  title: `Tarea ${id}`,
  description: "",
  completed,
  createdAt: 1,
});

const tasks = [make("1", false), make("2", true), make("3", false)];

describe("filterTasks", () => {
  it("devuelve todas con el filtro all", () => {
    expect(filterTasks(tasks, "all")).toHaveLength(3);
  });
  it("devuelve solo pendientes", () => {
    expect(filterTasks(tasks, "pending").map((t) => t.id)).toEqual(["1", "3"]);
  });
  it("devuelve solo completadas", () => {
    expect(filterTasks(tasks, "completed").map((t) => t.id)).toEqual(["2"]);
  });
  it("maneja una lista vacía", () => {
    expect(filterTasks([], "pending")).toEqual([]);
  });
});

describe("getTaskCounts", () => {
  it("cuenta por estado", () => {
    expect(getTaskCounts(tasks)).toEqual({ all: 3, pending: 2, completed: 1 });
  });
  it("devuelve ceros sin tareas", () => {
    expect(getTaskCounts([])).toEqual({ all: 0, pending: 0, completed: 0 });
  });
});
