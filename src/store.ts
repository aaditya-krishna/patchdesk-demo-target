import { isValidDate } from "./dates.js";
import { nextDueDate } from "./recurrence.js";
import type { NewTask, Task } from "./types.js";

export class TaskNotFoundError extends Error {
  constructor(id: number) {
    super(`Task ${id} not found`);
    this.name = "TaskNotFoundError";
  }
}

/** In-memory task store. Tasks are identified only by their stable id. */
export class TaskStore {
  private readonly tasks = new Map<number, Task>();
  private nextId = 1;

  create(input: NewTask): Task {
    const title = input.title.trim();
    if (title.length === 0 || title.length > 200) {
      throw new Error("Title must be 1-200 characters");
    }
    if (input.dueDate && !isValidDate(input.dueDate)) {
      throw new Error(`Invalid due date: ${input.dueDate}`);
    }
    const task: Task = {
      id: this.nextId++,
      title,
      notes: input.notes ?? "",
      status: "todo",
      dueDate: input.dueDate ?? null,
      labels: [...(input.labels ?? [])],
      assignee: input.assignee ?? null,
      priority: input.priority ?? "normal",
      completedAt: null,
      recurrence: input.recurrence ?? null,
    };
    this.tasks.set(task.id, task);
    return { ...task };
  }

  get(id: number): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }
    return { ...task, labels: [...task.labels] };
  }

  /** All tasks in id order. */
  list(): Task[] {
    return [...this.tasks.values()]
      .sort((a, b) => a.id - b.id)
      .map((task) => ({ ...task, labels: [...task.labels] }));
  }

  update(id: number, patch: Partial<Omit<Task, "id">>): Task {
    const task = this.get(id);
    const updated = { ...task, ...patch, id };
    this.tasks.set(id, updated);
    return { ...updated };
  }

  /**
   * Marks a task done. For a recurring task with a due date, also creates the
   * next occurrence and returns it.
   */
  complete(id: number, now: Date = new Date()): { task: Task; next: Task | null } {
    const task = this.update(id, { status: "done", completedAt: now.toISOString() });
    let next: Task | null = null;
    if (task.recurrence && task.dueDate) {
      next = this.create({
        title: task.title,
        notes: task.notes,
        dueDate: nextDueDate(task.dueDate, task.recurrence),
        labels: task.labels,
        assignee: task.assignee,
        priority: task.priority,
        recurrence: task.recurrence,
      });
    }
    return { task, next };
  }

  reopen(id: number): Task {
    return this.update(id, { status: "todo", completedAt: null });
  }
}
