import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Tasks from "./Tasks";
import type { Task } from "../types/task";

const tasks: Task[] = [
  { id: "1", userId: "u", title: "Tarea pendiente", description: "", completed: false, createdAt: 1 },
  { id: "2", userId: "u", title: "Tarea hecha", description: "", completed: true, createdAt: 2 },
];

vi.mock("../hooks/useTasks", () => ({
  useTasks: () => ({ tasks, loading: false }),
}));
vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({ user: { uid: "u", email: "a@b.com" } }),
}));
vi.mock("../services/authService", () => ({ logoutUser: vi.fn() }));
vi.mock("../services/taskService", () => ({
  saveTaskOrder: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  toggleTaskCompleted: vi.fn(),
}));

describe("Tasks - filtros", () => {
  it("muestra todas las tareas por defecto", () => {
    render(<Tasks />);
    expect(screen.getByText("Tarea pendiente")).toBeInTheDocument();
    expect(screen.getByText("Tarea hecha")).toBeInTheDocument();
  });

  it("al elegir Pendientes oculta las completadas", () => {
    render(<Tasks />);
    fireEvent.click(screen.getByRole("button", { name: /pendientes/i }));
    expect(screen.getByText("Tarea pendiente")).toBeInTheDocument();
    expect(screen.queryByText("Tarea hecha")).not.toBeInTheDocument();
  });

  it("al elegir Completadas oculta las pendientes", () => {
    render(<Tasks />);
    fireEvent.click(screen.getByRole("button", { name: /completadas/i }));
    expect(screen.getByText("Tarea hecha")).toBeInTheDocument();
    expect(screen.queryByText("Tarea pendiente")).not.toBeInTheDocument();
  });
});

describe("Tasks - orden", () => {
  it("permite elegir cómo ordenar", () => {
    render(<Tasks />);
    const select = screen.getByLabelText(/ordenar por/i) as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "priority" } });
    expect(select.value).toBe("priority");
  });
});
