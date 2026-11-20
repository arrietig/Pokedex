import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { PokemonCard } from "@/components/PokemonCard";
import { parsePagination } from "@/lib/pagination";
import { getPokemonPage } from "@/lib/pokeapi";

type SearchParams = Promise<{
  page?: string | string[];
  limit?: string | string[];
}>;

// en Next 16 searchParams es una Promise, por eso el await
export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { page, limit } = parsePagination(await searchParams);
  const data = await getPokemonPage(page, limit);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Pokédex</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {data.total} Pokémon disponibles
      </p>

      {data.items.length === 0 ? (
        // pasa con ?page=9999: es un número válido pero no hay resultados
        <div className="mt-10 text-center">
          <p className="text-lg">Esta página no existe.</p>
          <Link href="/" className="mt-2 inline-block underline">
            Volver al inicio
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
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            limit={data.limit}
          />
        </>
      )}
    </main>
  );
}
