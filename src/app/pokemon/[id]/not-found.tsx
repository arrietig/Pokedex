import Link from "next/link";

// se muestra cuando page.tsx llama a notFound()
export default function PokemonNotFound() {
  return (
    <main className="mx-auto max-w-4xl p-6 text-center">
      <h1 className="text-2xl font-bold">Ese Pokémon no existe</h1>
      <p className="mt-2 text-zinc-500">
        Revisa el número o el nombre e inténtalo de nuevo.
      </p>
      <Link href="/" className="mt-4 inline-block underline">
        Volver al listado
      </Link>
    </main>
  );
}
