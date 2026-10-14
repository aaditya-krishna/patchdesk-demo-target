export type Status = "todo" | "doing" | "done";
export type Priority = "low" | "normal" | "high";

export type Recurrence = { kind: "daily" } | { kind: "weekly" } | { kind: "monthly" };

export interface Task {
  /** Stable numeric id. Never reused. */
  id: number;
  title: string;
  notes: string;
  status: Status;
  /** Calendar date `YYYY-MM-DD` with no time of day, or null. */
  dueDate: string | null;
  labels: string[];
  assignee: string | null;
  priority: Priority;
  /** ISO timestamp, set when the task is completed. */
  completedAt: string | null;
  recurrence: Recurrence | null;
}

export interface NewTask {
  title: string;
  notes?: string;
  dueDate?: string | null;
  labels?: string[];
  assignee?: string | null;
  priority?: Priority;
  recurrence?: Recurrence | null;
}
