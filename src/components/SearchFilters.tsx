import Link from "next/link";
import {
  DEFAULT_LIMIT,
  buildListHref,
  type ListParams,
} from "@/lib/list-params";
import { POKEMON_TYPES } from "@/lib/type-colors";

const field =
  "rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm dark:border-zinc-700";

// form nativo con GET: el navegador arma /?q=...&type=... sin JavaScript
export function SearchFilters({ params }: { params: ListParams }) {
  const hasFilters = params.q !== "" || params.type !== "";

  return (
    <form action="/" method="get" className="mt-6 flex flex-wrap gap-2">
      <input
        type="search"
        name="q"
        defaultValue={params.q}
        maxLength={30}
        placeholder="Nombre o ID (pikachu, 25)"
        aria-label="Buscar Pokémon por nombre o ID"
        className={`${field} w-64`}
      />

      <select
        name="type"
        defaultValue={params.type}
        aria-label="Filtrar por tipo"
        className={`${field} capitalize`}
      >
        <option value="">Todos los tipos</option>
        {POKEMON_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>

      {/* para no perder el tamaño de página elegido al buscar */}
      {params.limit !== DEFAULT_LIMIT && (
        <input type="hidden" name="limit" value={params.limit} />
      )}

      <button
        type="submit"
        className="rounded-md bg-zinc-900 px-4 py-1.5 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Buscar
      </button>

      {hasFilters && (
        <Link
          href={buildListHref({ ...params, q: "", type: "", page: 1 })}
          className="self-center text-sm underline"
        >
          Limpiar
        </Link>
      )}
    </form>
  );
}
