import type { Task } from "./types.js";

export const CSV_HEADER = ["id", "title", "status", "due_date", "labels", "assignee", "priority", "notes"];

function row(task: Task): string[] {
  return [
    String(task.id),
    task.title,
    task.status,
    task.dueDate ?? "",
    task.labels.join(";"),
    task.assignee ?? "",
    task.priority,
    task.notes,
  ];
}

/** Exports tasks as CSV with a header row (see the CSV section of README.md). */
export function exportCsv(tasks: readonly Task[]): string {
  const lines = [CSV_HEADER, ...tasks.map(row)].map((fields) => fields.join(","));
  return `${lines.join("\r\n")}\r\n`;
}
