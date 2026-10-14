export const MAX_PAGE_SIZE = 200;

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

/** 1-based pagination. Every item appears on exactly one page. */
export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new RangeError("page must be an integer >= 1");
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new RangeError(`pageSize must be an integer from 1 to ${MAX_PAGE_SIZE}`);
  }
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, items.length - 1);
  return { items: items.slice(start, end), page, pageSize, total: items.length };
}
