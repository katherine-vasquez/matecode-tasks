import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TodoList from "./TodoList";
import type { Task } from "../types/task";

const svc = vi.hoisted(() => ({
  deleteTask: vi.fn(),
  toggleTaskCompleted: vi.fn(),
  updateTask: vi.fn(),
}));
vi.mock("../services/taskService", () => svc);

const tasks: Task[] = [
  { id: "1", userId: "u", title: "Comprar café", description: "molido", completed: false, createdAt: 1 },
];

beforeEach(() => {
  Object.values(svc).forEach((fn) => fn.mockReset());
  svc.deleteTask.mockResolvedValue(undefined);
  svc.toggleTaskCompleted.mockResolvedValue(undefined);
  svc.updateTask.mockResolvedValue(undefined);
});

describe("TodoList - comportamiento", () => {
  it("al marcar la casilla llama a toggleTaskCompleted", () => {
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(svc.toggleTaskCompleted).toHaveBeenCalledWith("1", false);
  });

  it("al eliminar llama a deleteTask con el id", () => {
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
    expect(svc.deleteTask).toHaveBeenCalledWith("1");
  });

  it("edita una tarea y guarda los valores sin espacios sobrantes", async () => {
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    fireEvent.change(screen.getByLabelText("Título de la tarea"), {
      target: { value: "  Comprar té  " },
    });
    fireEvent.click(screen.getByRole("button", { name: /guardar/i }));
    await waitFor(() =>
      expect(svc.updateTask).toHaveBeenCalledWith(
        "1",
        expect.objectContaining({ title: "Comprar té" }),
      ),
    );
  });

  it("no guarda si el título queda vacío (caso borde)", () => {
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    fireEvent.change(screen.getByLabelText("Título de la tarea"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /guardar/i }));
    expect(svc.updateTask).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/no puede quedar vacío/i);
  });

  it("cancelar la edición descarta los cambios", () => {
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(svc.updateTask).not.toHaveBeenCalled();
    expect(screen.getByText("Comprar café")).toBeInTheDocument();
  });

  it("muestra un error si Firestore falla al eliminar", async () => {
    svc.deleteTask.mockRejectedValue(new Error("permission-denied"));
    render(<TodoList tasks={tasks} />);
    fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo eliminar/i);
  });

  it("muestra un mensaje personalizado cuando no hay tareas", () => {
    render(<TodoList tasks={[]} emptyMessage="No hay tareas con este filtro." />);
    expect(screen.getByText("No hay tareas con este filtro.")).toBeInTheDocument();
  });
});
