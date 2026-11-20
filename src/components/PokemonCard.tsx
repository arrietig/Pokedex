import Image from "next/image";
import Link from "next/link";
import type { PokemonCard as PokemonCardData } from "@/lib/pokeapi";
import { typeColorClass } from "@/lib/type-colors";

export function PokemonCard({ pokemon }: { pokemon: PokemonCardData }) {
  return (
    // Cada tarjeta es un <Link>: navegación sin recargar la página completa.
    <Link
      href={`/pokemon/${pokemon.id}`}
      className="group flex flex-col items-center rounded-xl border border-zinc-200 p-4 transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800"
    >
      <span className="self-start text-xs font-mono text-zinc-500">
        #{String(pokemon.id).padStart(4, "0")}
      </span>

      {/* next/image optimiza el tamaño y evita saltos de layout. */}
      <Image
        src={pokemon.image}
        alt={`Artwork de ${pokemon.name}`}
        width={160}
        height={160}
        className="h-40 w-40 object-contain"
      />

      <h2 className="mt-2 text-lg font-semibold capitalize">{pokemon.name}</h2>

      <ul className="mt-2 flex gap-2">
        {pokemon.types.map((type) => (
          <li
            key={type}
            className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${typeColorClass(type)}`}
          >
            {type}
          </li>
        ))}
      </ul>
    </Link>
  );
}
