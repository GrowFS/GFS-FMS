export function formatTargetDate(iso: string | null | undefined): string {
  if (!iso) {
    return "—";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "—";
  }
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Date input value `YYYY-MM-DD` from ISO timestamp. */
export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) {
    return "";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "";
  }
  return d.toISOString().slice(0, 10);
}

/** End-of-day UTC ISO from `YYYY-MM-DD` date input. */
export function dateInputToPlannedEndAt(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const d = new Date(`${trimmed}T23:59:59.999Z`);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  return d.toISOString();
}