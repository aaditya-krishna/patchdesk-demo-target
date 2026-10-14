import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CSV_HEADER, exportCsv } from "../src/csv.js";
import { paginate } from "../src/pagination.js";
import { createTaskboardServer } from "../src/server.js";
import { TaskStore } from "../src/store.js";

describe("exportCsv", () => {
  it("writes a header and one row per task", () => {
    const store = new TaskStore();
    store.create({ title: "Plan sprint", labels: ["ops", "q3"], dueDate: "2026-03-10" });
    const lines = exportCsv(store.list()).trimEnd().split("\r\n");
    expect(lines[0]).toBe(CSV_HEADER.join(","));
    expect(lines[1]).toBe("1,Plan sprint,todo,2026-03-10,ops;q3,,normal,");
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 120 }, (_, index) => index + 1);

  it("returns the first page", () => {
    const page = paginate(items, 1, 50);
    expect(page).toMatchObject({ page: 1, pageSize: 50, total: 120 });
    expect(page.items[0]).toBe(1);
    expect(page.items).toHaveLength(50);
  });

  it("returns every item exactly once across pages, including the last", () => {
    expect(paginate(items, 3, 50).items).toEqual(Array.from({ length: 20 }, (_, index) => index + 101));
    expect(paginate(items, 1, 200).items).toEqual(items);
    for (const pageSize of [1, 7, 50, 119, 200]) {
      const seen: number[] = [];
      for (let page = 1; (page - 1) * pageSize < items.length; page += 1) {
        const result = paginate(items, page, pageSize);
        expect(result.total).toBe(items.length);
        seen.push(...result.items);
      }
      expect(seen).toEqual(items);
    }
  });

  it("rejects invalid page parameters", () => {
    expect(() => paginate(items, 0, 50)).toThrow(RangeError);
    expect(() => paginate(items, 1, 500)).toThrow(RangeError);
  });
});

describe("HTTP API", () => {
  const store = new TaskStore();
  const server = createTaskboardServer(store);
  let base = "";

  beforeAll(async () => {
    store.create({ title: "One" });
    store.create({ title: "Two" });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("lists tasks", async () => {
    const response = await fetch(`${base}/api/tasks?page=1&pageSize=10`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { total: number };
    expect(body.total).toBe(2);
  });

  it("completes a task and returns 404 for unknown tasks", async () => {
    expect((await fetch(`${base}/api/tasks/1/complete`, { method: "POST" })).status).toBe(200);
    expect((await fetch(`${base}/api/tasks/999/complete`, { method: "POST" })).status).toBe(404);
  });

  it("rejects an invalid sort", async () => {
    expect((await fetch(`${base}/api/tasks?sort=title`)).status).toBe(400);
  });
});
