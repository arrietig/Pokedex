export default function PokemonLoading() {
  return (
    <main className="mx-auto max-w-4xl p-6" aria-busy="true">
      <p className="text-sm text-zinc-500">Cargando Pokémon…</p>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="mx-auto aspect-square w-full max-w-sm animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-4">
          <div className="h-8 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </main>
  );
}
