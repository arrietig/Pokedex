import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPokemonDetail } from "@/lib/pokeapi";
import { typeColorClass } from "@/lib/type-colors";

type Props = { params: Promise<{ id: string }> };

const STAT_LABELS: Record<string, string> = {
  hp: "PS",
  attack: "Ataque",
  defense: "Defensa",
  "special-attack": "Ataque esp.",
  "special-defense": "Defensa esp.",
  speed: "Velocidad",
};

// 255 es el máximo posible de una stat base
const MAX_STAT = 255;

// la página repite la misma petición, pero fetch la reutiliza
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pokemon = await getPokemonDetail(id);
  if (!pokemon) return { title: "Pokémon no encontrado | Pokédex" };

  const name = pokemon.name[0].toUpperCase() + pokemon.name.slice(1);
  return { title: `${name} | Pokédex` };
}

export default async function PokemonPage({ params }: Props) {
  const { id } = await params;
  const pokemon = await getPokemonDetail(id);
  if (!pokemon) notFound();

  return (
    <main className="mx-auto max-w-4xl p-6">
      <Link href="/" className="text-sm underline">
        ← Volver al listado
      </Link>

      <header className="mt-4">
        <span className="font-mono text-sm text-zinc-500">
          #{String(pokemon.id).padStart(4, "0")}
        </span>
        <h1 className="text-4xl font-bold capitalize">{pokemon.name}</h1>
        <ul className="mt-2 flex gap-2">
          {pokemon.types.map((type) => (
            <li
              key={type}
              className={`rounded-full px-3 py-0.5 text-sm font-medium capitalize ${typeColorClass(type)}`}
            >
              {type}
            </li>
          ))}
        </ul>
      </header>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <Image
          src={pokemon.image}
          alt={`Artwork de ${pokemon.name}`}
          width={400}
          height={400}
          priority
          className="mx-auto h-auto w-full max-w-sm"
        />

        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-zinc-500">Altura</dt>
              <dd className="text-lg font-semibold">{pokemon.heightM} m</dd>
            </div>
            <div>
              <dt className="text-sm text-zinc-500">Peso</dt>
              <dd className="text-lg font-semibold">{pokemon.weightKg} kg</dd>
            </div>
          </dl>

          <section>
            <h2 className="text-lg font-semibold">Habilidades</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {pokemon.abilities.map((ability) => (
                <li
                  key={ability.name}
                  className="rounded-md border border-zinc-300 px-3 py-1 text-sm capitalize dark:border-zinc-700"
                >
                  {ability.name}
                  {ability.hidden && (
                    <span className="ml-1 text-xs text-zinc-500">(oculta)</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Estadísticas base</h2>
            <ul className="mt-2 space-y-2">
              {pokemon.stats.map((stat) => (
                <li key={stat.name} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 text-zinc-500">
                    {STAT_LABELS[stat.name] ?? stat.name}
                  </span>
                  <span className="w-8 shrink-0 text-right font-mono">
                    {stat.value}
                  </span>
                  <div
                    aria-hidden="true"
                    className="h-2 flex-1 rounded-full bg-zinc-200 dark:bg-zinc-800"
                  >
                    {/* el ancho es dinámico, por eso va en style y no en una clase */}
                    <div
                      className="h-2 rounded-full bg-zinc-900 dark:bg-zinc-100"
                      style={{
                        width: `${Math.min(100, (stat.value / MAX_STAT) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
