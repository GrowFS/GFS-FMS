"use client";

import type { Department } from "@/types";

const selectClassName =
  "border-input bg-background h-8 w-full min-w-[140px] rounded-md border px-2 text-sm";

type DepartmentSelectProps = {
  id?: string;
  departments: Department[];
  value: string;
  onChange: (departmentId: string) => void;
  disabled?: boolean;
  allowEmpty?: boolean;
};

export function DepartmentSelect({
  id,
  departments,
  value,
  onChange,
  disabled,
  allowEmpty = true,
}: DepartmentSelectProps) {
  return (
    <select
      id={id}
      className={selectClassName}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    >
      {allowEmpty ? <option value="">No department</option> : null}
      {departments
        .filter((d) => d.is_active)
        .map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
    </select>
  );
}