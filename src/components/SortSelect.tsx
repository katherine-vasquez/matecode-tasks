import type { SortMode } from "../types/task";

interface SortSelectProps {
  value: SortMode;
  onChange: (mode: SortMode) => void;
}

export default function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <div className="sort-select">
      <label htmlFor="sort">Ordenar por</label>
      <select
        id="sort"
        value={value}
        onChange={(e) => onChange(e.target.value as SortMode)}
      >
        <option value="manual">Manual (arrastrar)</option>
        <option value="priority">Prioridad</option>
        <option value="dueDate">Fecha de vencimiento</option>
      </select>
    </div>
  );
}
