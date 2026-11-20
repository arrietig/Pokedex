import { POKEMON_TYPES } from "./type-colors";

export const PAGE_SIZES = [10, 20, 50] as const;
export const DEFAULT_LIMIT = 20;
const MAX_QUERY_LENGTH = 30;

export type ListParams = {
  page: number;
  limit: number;
  q: string;
  type: string;
};

type RawParams = Record<string, string | string[] | undefined>;

// si el parámetro se repite llega como arreglo, se usa el primero
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(value: string | string[] | undefined): number | null {
  const raw = first(value);
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 ? n : null;
}

export function parseListParams(params: RawParams): ListParams {
  const page = parsePositiveInt(params.page) ?? 1;
  const requestedLimit = parsePositiveInt(params.limit);

  // solo se aceptan los tamaños permitidos, así ?limit=100000 no pasa
  const limit = (PAGE_SIZES as readonly number[]).includes(requestedLimit ?? -1)
    ? (requestedLimit as number)
    : DEFAULT_LIMIT;

  // "Mr Mime " -> "mr-mime", que es como los llama la API
  const q = (first(params.q) ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .slice(0, MAX_QUERY_LENGTH);

  const rawType = first(params.type) ?? "";
  const type = POKEMON_TYPES.includes(rawType) ? rawType : "";

  return { page, limit, q, type };
}

export function buildListHref(params: ListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.type) search.set("type", params.type);
  if (params.page > 1) search.set("page", String(params.page));
  if (params.limit !== DEFAULT_LIMIT) search.set("limit", String(params.limit));
  const query = search.toString();
  return query ? `/?${query}` : "/";
}
