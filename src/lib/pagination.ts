export const PAGE_SIZES = [10, 20, 50] as const;
export const DEFAULT_LIMIT = 20;

function parsePositiveInt(value: string | string[] | undefined): number | null {
  // si el parámetro se repite llega como arreglo, se usa el primero
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 ? n : null;
}

export function parsePagination(params: {
  page?: string | string[];
  limit?: string | string[];
}): { page: number; limit: number } {
  const page = parsePositiveInt(params.page) ?? 1;
  const requestedLimit = parsePositiveInt(params.limit);

  // solo se aceptan los tamaños permitidos, así ?limit=100000 no pasa
  const limit = (PAGE_SIZES as readonly number[]).includes(requestedLimit ?? -1)
    ? (requestedLimit as number)
    : DEFAULT_LIMIT;

  return { page, limit };
}

export function buildPageHref(page: number, limit: number): string {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
