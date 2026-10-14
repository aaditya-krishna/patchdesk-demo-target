import { filterTasks, sortTasks, type SortKey, type TaskFilter } from "./filters.js";
import type { TaskStore } from "./store.js";
import type { Task } from "./types.js";

/**
 * A board view: the store seen through a filter and a sort order. UI rows
 * call the position-based actions with the row index the user clicked.
 */
export class BoardView {
  constructor(
    private readonly store: TaskStore,
    private readonly filter: TaskFilter,
    private readonly sort: SortKey,
    private readonly today: string,
  ) {}

  visibleTasks(): Task[] {
    return sortTasks(filterTasks(this.store.list(), this.filter, this.today), this.sort);
  }

  private taskAt(position: number): Task {
    const task = this.store.list()[position];
    if (!task) {
      throw new RangeError(`No task at position ${position}`);
    }
    return task;
  }

  /** Completes the task shown at `position` (0-based) in this view. */
  completeAt(position: number, now: Date = new Date()): Task {
    return this.store.complete(this.taskAt(position).id, now).task;
  }

  /** Assigns the task shown at `position` (0-based) in this view. */
  assignAt(position: number, assignee: string): Task {
    return this.store.update(this.taskAt(position).id, { assignee });
  }
}
