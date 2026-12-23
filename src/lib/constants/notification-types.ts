export const NOTIFICATION_TYPES = [
  "task_assigned",
  "task_ready",
  "task_completed",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];