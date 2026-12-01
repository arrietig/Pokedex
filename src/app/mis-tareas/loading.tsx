export default function TasksLoading() {
  return (
    <main className="mx-auto max-w-3xl p-6" aria-busy="true">
      <h1 className="text-3xl font-bold">Mis tareas</h1>
      <p className="mt-1 text-sm text-zinc-500">Cargando tus tareas…</p>
      <ul className="mt-6 space-y-2">
        {Array.from({ length: 4 }, (_, i) => (
          <li
            key={i}
            className="h-12 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800"
          />
        ))}
      </ul>
    </main>
  );
}
