"use client"; // error.tsx DEBE ser Client Component (usa un botón con onClick).

// Next lo muestra si page.tsx lanza un error (por ejemplo, PokéAPI caída).
// Así el usuario ve un mensaje claro en lugar de una pantalla rota.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-6xl p-6 text-center">
      <h1 className="text-2xl font-bold">No pudimos cargar los Pokémon</h1>
      <p className="mt-2 text-zinc-500">
        Hubo un problema al comunicarnos con PokéAPI. Intenta de nuevo.
      </p>
      {/* En producción Next oculta el detalle del error; el digest sirve para buscarlo en logs. */}
      {error.digest && (
        <p className="mt-1 text-xs text-zinc-400">Código: {error.digest}</p>
      )}
      <button
        onClick={reset}
        className="mt-4 rounded-md bg-zinc-900 px-4 py-2 text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Reintentar
      </button>
    </main>
  );
}
