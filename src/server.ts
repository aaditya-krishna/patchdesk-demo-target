import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

import { exportCsv } from "./csv.js";
import { sortTasks, type SortKey } from "./filters.js";
import { paginate } from "./pagination.js";
import { TaskNotFoundError, type TaskStore } from "./store.js";

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

const SORT_KEYS: readonly SortKey[] = ["id", "due", "priority"];

export function handle(store: TaskStore, request: IncomingMessage, response: ServerResponse): void {
  const url = new URL(request.url ?? "/", "http://localhost");
  try {
    if (request.method === "GET" && url.pathname === "/api/tasks") {
      const sort = (url.searchParams.get("sort") ?? "id") as SortKey;
      if (!SORT_KEYS.includes(sort)) {
        send(response, 400, { error: "invalid sort" });
        return;
      }
      const page = Number(url.searchParams.get("page") ?? "1");
      const pageSize = Number(url.searchParams.get("pageSize") ?? "50");
      send(response, 200, paginate(sortTasks(store.list(), sort), page, pageSize));
      return;
    }
    const complete = /^\/api\/tasks\/(\d+)\/complete$/.exec(url.pathname);
    if (request.method === "POST" && complete) {
      send(response, 200, store.complete(Number(complete[1])));
      return;
    }
    if (request.method === "GET" && url.pathname === "/api/export.csv") {
      response.writeHead(200, { "Content-Type": "text/csv; charset=utf-8" });
      response.end(exportCsv(store.list()));
      return;
    }
    send(response, 404, { error: "not found" });
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      send(response, 404, { error: error.message });
    } else if (error instanceof RangeError) {
      send(response, 400, { error: error.message });
    } else {
      send(response, 500, { error: "internal error" });
    }
  }
}

export function createTaskboardServer(store: TaskStore): Server {
  return createServer((request, response) => handle(store, request, response));
}
