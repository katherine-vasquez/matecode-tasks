import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Tasks from "./Tasks";
import type { Task } from "../types/task";

const tasks: Task[] = [
  { id: "1", userId: "u", title: "Tarea pendiente", description: "", completed: false, createdAt: 1 },
  { id: "2", userId: "u", title: "Tarea hecha", description: "", completed: true, createdAt: 2 },
];

const state = vi.hoisted(() => ({
  tasks: [] as Task[],
  loading: false,
  error: null as string | null,
}));
const sendSummaryEmail = vi.hoisted(() => vi.fn());

vi.mock("../hooks/useTasks", () => ({
  useTasks: () => ({ tasks: state.tasks, loading: state.loading, error: state.error }),
}));
vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({ user: { uid: "u", email: "a@b.com" } }),
}));
vi.mock("../services/authService", () => ({ logoutUser: vi.fn() }));
vi.mock("../services/emailService", () => ({ sendSummaryEmail }));
vi.mock("../services/taskService", () => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  toggleTaskCompleted: vi.fn(),
  saveTaskOrder: vi.fn(),
}));

beforeEach(() => {
  state.tasks = tasks;
  state.loading = false;
  state.error = null;
  sendSummaryEmail.mockReset();
});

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

  it("solo muestra el asa de arrastre en modo manual", () => {
    render(<Tasks />);
    expect(screen.getAllByLabelText(/arrastrar para reordenar/i)).toHaveLength(2);
    fireEvent.change(screen.getByLabelText(/ordenar por/i), {
      target: { value: "dueDate" },
    });
    expect(screen.queryByLabelText(/arrastrar para reordenar/i)).not.toBeInTheDocument();
  });
});

describe("Tasks - estados de carga y error", () => {
  it("muestra el estado de carga", () => {
    state.loading = true;
    render(<Tasks />);
    expect(screen.getByText(/cargando tareas/i)).toBeInTheDocument();
  });

  it("muestra un error si falla la suscripción a Firestore", () => {
    state.error = "No se pudieron cargar las tareas.";
    render(<Tasks />);
    expect(screen.getByRole("alert")).toHaveTextContent(/no se pudieron cargar/i);
  });
});

describe("Tasks - resumen por email", () => {
  it("muestra éxito cuando el envío funciona", async () => {
    sendSummaryEmail.mockResolvedValue(undefined);
    render(<Tasks />);
    fireEvent.click(screen.getByRole("button", { name: /enviar resumen/i }));
    expect(await screen.findByText(/resumen enviado correctamente/i)).toBeInTheDocument();
    expect(sendSummaryEmail).toHaveBeenCalledWith("a@b.com", tasks);
  });

  it("muestra un error cuando falla la función serverless", async () => {
    sendSummaryEmail.mockRejectedValue(new Error("500"));
    render(<Tasks />);
    fireEvent.click(screen.getByRole("button", { name: /enviar resumen/i }));
    expect(await screen.findByText(/no se pudo enviar el resumen/i)).toBeInTheDocument();
  });

  it("deshabilita el botón mientras se envía", async () => {
    let resolve: () => void = () => {};
    sendSummaryEmail.mockReturnValue(new Promise<void>((r) => (resolve = r)));
    render(<Tasks />);
    fireEvent.click(screen.getByRole("button", { name: /enviar resumen/i }));
    expect(await screen.findByRole("button", { name: /enviando/i })).toBeDisabled();
    resolve();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /enviar resumen/i })).toBeEnabled(),
    );
  });

  it("no permite enviar si no hay tareas", () => {
    state.tasks = [];
    render(<Tasks />);
    expect(screen.getByRole("button", { name: /enviar resumen/i })).toBeDisabled();
  });
});
