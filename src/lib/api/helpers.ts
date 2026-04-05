import type { ListParams, PaginatedResponse } from "@/types/api";

function coerceNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function readOptionalNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }

  return undefined;
}

export function buildListParams(params: ListParams = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  );
}

function resolvePayloadContainer(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return payload;
  }

  const record = payload as Record<string, unknown>;
  const nestedData = record.data;

  if (nestedData && typeof nestedData === "object" && !Array.isArray(nestedData)) {
    return nestedData;
  }

  return payload;
}

export function normalizeEntity<T>(payload: unknown) {
  if (payload && typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    return (data.data ?? data.item ?? payload) as T;
  }

  return payload as T;
}

export function normalizeArrayPayload<T>(payload: unknown): T[] {
  const container = resolvePayloadContainer(payload);

  if (Array.isArray(container)) {
    return container as T[];
  }

  if (container && typeof container === "object") {
    const data = container as Record<string, unknown>;
    const arrayCandidate = data.items ?? data.content ?? data.results ?? data.data;

    if (Array.isArray(arrayCandidate)) {
      return arrayCandidate as T[];
    }
  }

  return [];
}

export function normalizePaginatedResponse<T>(payload: unknown): PaginatedResponse<T> {
  const items = normalizeArrayPayload<T>(payload);
  const container = resolvePayloadContainer(payload);

  if (!container || typeof container !== "object" || Array.isArray(container)) {
    return {
      items,
      meta: {
        page: 1,
        pageSize: items.length || 10,
        total: items.length,
        totalPages: items.length > 0 ? 1 : 0,
      },
    };
  }

  const data = container as Record<string, unknown>;
  const meta = (data.meta ?? {}) as Record<string, unknown>;
  const pageSize = coerceNumber(meta.pageSize ?? data.size ?? data.pageSize, items.length || 10);
  const total = coerceNumber(meta.total ?? data.totalElements ?? data.total, items.length);
  const metaPage = readOptionalNumber(meta.page);
  const dataPage = readOptionalNumber(data.page);
  const springPage = readOptionalNumber(data.number);
  const currentPage = metaPage ?? (dataPage ?? springPage ?? 0) + 1;
  const totalPages = coerceNumber(meta.totalPages ?? data.totalPages, Math.ceil(total / Math.max(pageSize, 1)));

  return {
    items,
    meta: {
      page: currentPage,
      pageSize,
      total,
      totalPages,
    },
  };
}

export function buildClientPagination<T>(items: T[], page: number, pageSize: number): PaginatedResponse<T> {
  const total = items.length;
  const totalPages = Math.max(Math.ceil(total / Math.max(pageSize, 1)), 1);
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (safePage - 1) * pageSize;

  return {
    items: items.slice(startIndex, startIndex + pageSize),
    meta: {
      page: safePage,
      pageSize,
      total,
      totalPages,
    },
  };
}
