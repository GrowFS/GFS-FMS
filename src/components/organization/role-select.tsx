"use client";

import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
} from "@/lib/constants/org-roles";

const selectClassName =
  "border-input bg-background h-8 w-full min-w-[140px] rounded-md border px-2 text-sm";

type RoleSelectProps = {
  id?: string;
  value: OrganizationRole;
  onChange: (role: OrganizationRole) => void;
  disabled?: boolean;
};

export function RoleSelect({ id, value, onChange, disabled }: RoleSelectProps) {
  return (
    <select
      id={id}
      className={selectClassName}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as OrganizationRole)}
    >
      {(
        Object.entries(ORGANIZATION_ROLE_LABELS) as [OrganizationRole, string][]
      ).map(([roleValue, label]) => (
        <option key={roleValue} value={roleValue}>
          {label}
        </option>
      ))}
    </select>
  );
}