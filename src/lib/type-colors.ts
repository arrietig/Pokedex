// Color de la insignia por tipo de Pokémon.
// Tailwind solo genera las clases que aparecen escritas COMPLETAS en el código,
// por eso no se arman con plantillas (`bg-${color}-500` no funcionaría).

const TYPE_COLORS: Record<string, string> = {
  normal: "bg-stone-400 text-white",
  fire: "bg-orange-500 text-white",
  water: "bg-blue-500 text-white",
  electric: "bg-yellow-400 text-zinc-900",
  grass: "bg-green-500 text-white",
  ice: "bg-cyan-300 text-zinc-900",
  fighting: "bg-red-700 text-white",
  poison: "bg-purple-500 text-white",
  ground: "bg-amber-600 text-white",
  flying: "bg-sky-400 text-white",
  psychic: "bg-pink-500 text-white",
  bug: "bg-lime-500 text-zinc-900",
  rock: "bg-yellow-700 text-white",
  ghost: "bg-indigo-600 text-white",
  dragon: "bg-violet-600 text-white",
  dark: "bg-zinc-700 text-white",
  steel: "bg-slate-400 text-white",
  fairy: "bg-rose-300 text-zinc-900",
};

export function typeColorClass(type: string): string {
  return TYPE_COLORS[type] ?? "bg-zinc-500 text-white";
}
