import { addDays, fromUtcDate, toUtcDate } from "./dates.js";
import type { Recurrence } from "./types.js";

/** The due date of the next occurrence of a recurring task. */
export function nextDueDate(dueDate: string, recurrence: Recurrence): string {
  switch (recurrence.kind) {
    case "daily":
      return addDays(dueDate, 1);
    case "weekly":
      return addDays(dueDate, 7);
    case "monthly": {
      const date = toUtcDate(dueDate);
      date.setUTCMonth(date.getUTCMonth() + 1);
      return fromUtcDate(date);
    }
  }
}
