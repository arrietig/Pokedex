import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { PokemonCard } from "@/components/PokemonCard";
import { SearchFilters } from "@/components/SearchFilters";
import { buildListHref, parseListParams } from "@/lib/list-params";
import { getPokemonList } from "@/lib/pokeapi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// en Next 16 searchParams es una Promise, por eso el await
export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = parseListParams(await searchParams);
  const data = await getPokemonList(params);
  const filtering = params.q !== "" || params.type !== "";

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Pokédex</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {filtering
          ? `${data.total} resultado(s)`
          : `${data.total} Pokémon disponibles`}
      </p>

      <SearchFilters params={params} />

      {data.items.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-lg">
            {data.total === 0
              ? "No encontramos Pokémon con esa búsqueda."
              : "Esta página no existe."}
          </p>
          <Link
            href={buildListHref({ ...params, q: "", type: "", page: 1 })}
            className="mt-2 inline-block underline"
          >
            Ver todos los Pokémon
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {data.items.map((pokemon) => (
              <li key={pokemon.id}>
                <PokemonCard pokemon={pokemon} />
              </li>
            ))}
          </ul>
          {data.totalPages > 1 && (
            <Pagination params={params} totalPages={data.totalPages} />
          )}
        </>
      )}
    </main>
  );
}
