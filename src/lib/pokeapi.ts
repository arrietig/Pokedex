// Capa de acceso a PokéAPI.
// Todo el código que habla con la API vive aquí: los componentes nunca
// llaman a fetch() directamente. Así, si cambia la API, se toca un solo archivo.

const BASE_URL = process.env.POKEAPI_BASE_URL ?? "https://pokeapi.co/api/v2";

// Los datos de PokéAPI casi nunca cambian: los cacheamos 24 horas.
const REVALIDATE_SECONDS = 60 * 60 * 24;

// ---------- Tipos de las respuestas crudas de la API ----------
// Solo declaramos los campos que usamos; TypeScript ignora el resto.

type PokemonListResponse = {
  count: number;
  results: { name: string; url: string }[];
};

type PokemonResponse = {
  id: number;
  name: string;
  types: { slot: number; type: { name: string } }[];
};

// ---------- Tipos propios de la app ----------
// Es lo que entienden nuestros componentes (más simple que la respuesta cruda).

export type PokemonCard = {
  id: number;
  name: string;
  image: string;
  types: string[];
};

export type PokemonPage = {
  items: PokemonCard[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

// Error propio: permite saber el status HTTP (404, 500...) en quien lo capture.
export class PokeApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PokeApiError";
  }
}

// ---------- Helpers ----------

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  // fetch() NO lanza error con un 404 o 500: hay que revisar res.ok a mano.
  if (!res.ok) {
    throw new PokeApiError(
      `PokéAPI respondió ${res.status} en ${path}`,
      res.status,
    );
  }

  return res.json() as Promise<T>;
}

// El artwork oficial se puede construir a partir del id, sin pedir nada más.
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function toCard(data: PokemonResponse): PokemonCard {
  return {
    id: data.id,
    name: data.name,
    image: artworkUrl(data.id),
    // "slot" indica el orden (tipo primario, secundario).
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
  };
}

// ---------- Funciones públicas ----------

export async function getPokemonCard(
  idOrName: string | number,
): Promise<PokemonCard> {
  const data = await fetchJson<PokemonResponse>(`/pokemon/${idOrName}`);
  return toCard(data);
}

export async function getPokemonPage(
  page: number,
  limit: number,
): Promise<PokemonPage> {
  const offset = (page - 1) * limit;

  // 1) El listado solo trae nombre + url (sin tipos ni imagen).
  const list = await fetchJson<PokemonListResponse>(
    `/pokemon?limit=${limit}&offset=${offset}`,
  );

  // 2) Pedimos el detalle de cada uno EN PARALELO (Promise.all), no uno por uno.
  const items = await Promise.all(
    list.results.map((p) => getPokemonCard(p.name)),
  );

  return {
    items,
    total: list.count,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(list.count / limit)),
  };
}
