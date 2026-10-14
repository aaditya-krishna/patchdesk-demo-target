# Taskboard (PatchDesk demo target)

A small task-management library and HTTP API. It exists as the target repository for PatchDesk, which investigates bug reports against it. **This is demo software with known bugs, not a product.**

## Commands

```bash
pnpm install
pnpm test        # Vitest
pnpm typecheck
```

Requires Node 24+.

## Behavior (the specification)

- **Tasks** have a stable numeric `id`, which is never reused. Every action identifies tasks by id. Positions in a list are for display only.
- **Board views** (`BoardView`) show the store through a filter and a sort order. `completeAt(position)` and `assignAt(position)` act on **the task shown at that position in the view**.
- **Filters** combine with AND. **Label filters are case-insensitive**: "Urgent" matches tasks labeled "urgent". `overdue` means the due date is strictly before the viewer's today.
- **Sorting** by due date puts tasks without a due date last. Ties break by id.
- **Due dates** are calendar dates (`YYYY-MM-DD`). `formatDueDate` shows **the same calendar date in every timezone**. The timezone only affects what "today" means.
- **Recurrence**: daily adds one day and weekly adds seven. Monthly keeps the day of the month; when the next month is shorter, it falls on that month's last day (Jan 31 → Feb 28, or Feb 29 in leap years).
- **CSV export** follows RFC 4180: fields containing commas, double quotes, or line breaks are wrapped in double quotes, and inner double quotes are doubled. Labels are joined with `;`.
- **Pagination** is 1-based. `pageSize` runs from 1 to 200. Every item appears on exactly one page, so requesting every page returns all `total` items once.

## Layout

- `src/`: library and HTTP server (`node:http`, no framework)
- `tests/`: Vitest tests
