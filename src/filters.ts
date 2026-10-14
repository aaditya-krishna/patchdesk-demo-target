import type { Priority, Status, Task } from "./types.js";

export type DueWindow = "overdue" | "today" | "none";

export interface TaskFilter {
  label?: string;
  assignee?: string;
  status?: Status;
  priority?: Priority;
  dueWindow?: DueWindow;
}

export type SortKey = "id" | "due" | "priority";

const PRIORITY_RANK: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

/** Filters combine with AND. `today` is the viewer's calendar date (`YYYY-MM-DD`). */
export function filterTasks(tasks: readonly Task[], filter: TaskFilter, today: string): Task[] {
  return tasks.filter((task) => {
    if (filter.label !== undefined && !task.labels.includes(filter.label)) {
      return false;
    }
    if (filter.assignee !== undefined && task.assignee !== filter.assignee) {
      return false;
    }
    if (filter.status !== undefined && task.status !== filter.status) {
      return false;
    }
    if (filter.priority !== undefined && task.priority !== filter.priority) {
      return false;
    }
    if (filter.dueWindow === "overdue" && !(task.dueDate !== null && task.dueDate < today)) {
      return false;
    }
    if (filter.dueWindow === "today" && task.dueDate !== today) {
      return false;
    }
    if (filter.dueWindow === "none" && task.dueDate !== null) {
      return false;
    }
    return true;
  });
}

/** Stable sort; ties break by id. Tasks without a due date sort last. */
export function sortTasks(tasks: readonly Task[], key: SortKey): Task[] {
  return [...tasks].sort((a, b) => {
    if (key === "due") {
      if (a.dueDate !== b.dueDate) {
        if (a.dueDate === null) return 1;
        if (b.dueDate === null) return -1;
        return a.dueDate < b.dueDate ? -1 : 1;
      }
    } else if (key === "priority") {
      const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (diff !== 0) return diff;
    }
    return a.id - b.id;
  });
}
