import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import TaskFilterBar from "./TaskFilterBar";

const counts = { all: 3, pending: 2, completed: 1 };

describe("TaskFilterBar", () => {
  it("marca como presionado el filtro activo", () => {
    render(<TaskFilterBar value="pending" counts={counts} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /pendientes/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: /todas/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("llama a onChange con el filtro elegido", () => {
    const onChange = vi.fn();
    render(<TaskFilterBar value="all" counts={counts} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /completadas/i }));
    expect(onChange).toHaveBeenCalledWith("completed");
  });
});
