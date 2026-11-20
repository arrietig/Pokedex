// Next muestra este archivo automáticamente mientras page.tsx espera a la API.
// Usamos "esqueletos" con la misma forma que las tarjetas reales para que
// la página no "salte" cuando llegan los datos.
export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl p-6" aria-busy="true">
      <h1 className="text-3xl font-bold">Pokédex</h1>
      <p className="mt-1 text-sm text-zinc-500">Cargando Pokémon…</p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <li
            key={i}
            className="h-64 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
          />
        ))}
      </ul>
    </main>
  );
}
