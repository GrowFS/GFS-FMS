"use client";

import type { OrganizationMemberListItem } from "@/types";

const selectClassName =
  "border-input bg-background flex h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3";

type MemberSelectProps = {
  id: string;
  members: OrganizationMemberListItem[];
  value: string;
  onChange: (userId: string) => void;
  disabled?: boolean;
  required?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
};

function memberLabel(m: OrganizationMemberListItem): string {
  const name = m.full_name?.trim();
  if (name) {
    return `${name} (${m.email})`;
  }
  return m.email;
}

export function MemberSelect({
  id,
  members,
  value,
  onChange,
  disabled,
  required,
  allowEmpty,
  emptyLabel = "No default (process manager on launch)",
}: MemberSelectProps) {
  return (
    <select
      id={id}
      className={selectClassName}
      value={value}
      disabled={disabled}
      required={required && !allowEmpty}
      onChange={(e) => onChange(e.target.value)}
    >
      {allowEmpty ? (
        <option value="">{emptyLabel}</option>
      ) : null}
      {members.length === 0 ? (
        <option value="">No members</option>
      ) : (
        members.map((m) => (
          <option key={m.user_id} value={m.user_id}>
            {memberLabel(m)} — {m.role.replaceAll("_", " ")}
          </option>
        ))
      )}
    </select>
  );
}