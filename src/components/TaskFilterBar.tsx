import type { TaskFilter } from "../types/task";

interface TaskFilterBarProps {
  value: TaskFilter;
  counts: Record<TaskFilter, number>;
  onChange: (filter: TaskFilter) => void;
}

const OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendientes" },
  { value: "completed", label: "Completadas" },
];

export default function TaskFilterBar({ value, counts, onChange }: TaskFilterBarProps) {
  return (
    <div className="filter-bar" role="group" aria-label="Filtrar tareas">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="filter-btn"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label} <span className="filter-count">{counts[opt.value]}</span>
        </button>
      ))}
    </div>
  );
}
