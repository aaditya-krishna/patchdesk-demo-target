import { describe, expect, it } from "vitest";

import { TaskNotFoundError, TaskStore } from "../src/store.js";

describe("TaskStore", () => {
  it("creates tasks with stable, increasing ids and defaults", () => {
    const store = new TaskStore();
    const a = store.create({ title: " Write spec " });
    const b = store.create({ title: "Review", labels: ["docs"], dueDate: "2026-03-10" });
    expect(a).toMatchObject({ id: 1, title: "Write spec", status: "todo", priority: "normal" });
    expect(b.id).toBe(2);
    expect(store.list().map((task) => task.id)).toEqual([1, 2]);
  });

  it("rejects empty titles and invalid due dates", () => {
    const store = new TaskStore();
    expect(() => store.create({ title: "  " })).toThrow();
    expect(() => store.create({ title: "x", dueDate: "2026-02-30" })).toThrow();
  });

  it("completes and reopens a task", () => {
    const store = new TaskStore();
    const task = store.create({ title: "Ship" });
    const now = new Date("2026-03-10T12:00:00Z");
    expect(store.complete(task.id, now)).toEqual({
      task: expect.objectContaining({ status: "done", completedAt: now.toISOString() }),
      next: null,
    });
    expect(store.reopen(task.id)).toMatchObject({ status: "todo", completedAt: null });
  });

  it("creates the next occurrence of a daily recurring task", () => {
    const store = new TaskStore();
    const task = store.create({ title: "Standup", dueDate: "2026-03-10", recurrence: { kind: "daily" } });
    const { next } = store.complete(task.id);
    expect(next).toMatchObject({ title: "Standup", dueDate: "2026-03-11", status: "todo" });
  });

  it("throws TaskNotFoundError for unknown ids", () => {
    expect(() => new TaskStore().get(99)).toThrow(TaskNotFoundError);
  });

  it("returns copies, so callers cannot mutate stored tasks", () => {
    const store = new TaskStore();
    const task = store.create({ title: "x", labels: ["a"] });
    store.get(task.id).labels.push("b");
    expect(store.get(task.id).labels).toEqual(["a"]);
  });
});
