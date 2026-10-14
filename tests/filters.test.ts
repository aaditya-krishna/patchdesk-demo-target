import { describe, expect, it } from "vitest";

import { BoardView } from "../src/board.js";
import { filterTasks, sortTasks } from "../src/filters.js";
import { TaskStore } from "../src/store.js";

function seed(): TaskStore {
  const store = new TaskStore();
  store.create({ title: "A", labels: ["launch"], assignee: "lee", dueDate: "2026-03-08" });
  store.create({ title: "B", labels: ["ops"], assignee: "kim", dueDate: "2026-03-10" });
  store.create({ title: "C", labels: ["launch"], priority: "high" });
  return store;
}

const today = "2026-03-10";

describe("filterTasks", () => {
  it("filters by label, assignee, and due window", () => {
    const tasks = seed().list();
    expect(filterTasks(tasks, { label: "launch" }, today).map((t) => t.title)).toEqual(["A", "C"]);
    expect(filterTasks(tasks, { assignee: "kim" }, today).map((t) => t.title)).toEqual(["B"]);
    expect(filterTasks(tasks, { dueWindow: "overdue" }, today).map((t) => t.title)).toEqual(["A"]);
    expect(filterTasks(tasks, { dueWindow: "today" }, today).map((t) => t.title)).toEqual(["B"]);
    expect(filterTasks(tasks, { dueWindow: "none" }, today).map((t) => t.title)).toEqual(["C"]);
  });

  it("combines filters with AND", () => {
    const tasks = seed().list();
    expect(filterTasks(tasks, { label: "launch", assignee: "lee" }, today)).toHaveLength(1);
  });
});

describe("sortTasks", () => {
  it("sorts by due date with undated tasks last, and by priority", () => {
    const tasks = seed().list();
    expect(sortTasks(tasks, "due").map((t) => t.title)).toEqual(["A", "B", "C"]);
    expect(sortTasks(tasks, "priority").map((t) => t.title)).toEqual(["C", "A", "B"]);
  });
});

describe("BoardView", () => {
  it("lists visible tasks and completes the task at a position", () => {
    const store = seed();
    const view = new BoardView(store, {}, "id", today);
    expect(view.visibleTasks().map((t) => t.title)).toEqual(["A", "B", "C"]);
    expect(view.completeAt(1).title).toBe("B");
    expect(store.get(2).status).toBe("done");
  });

  it("assigns the task at a position", () => {
    const store = seed();
    const view = new BoardView(store, {}, "id", today);
    expect(view.assignAt(2, "ana").assignee).toBe("ana");
  });
});
