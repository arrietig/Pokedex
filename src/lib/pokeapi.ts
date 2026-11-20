// acceso a pokeapi 
// el codigo que ingresa en pokeapi es el que se encarga de hacer fetch() a la API y parsear la respuesta.
// se toca solo un archivo si llaman a pokeapi, no hay que tocar los componentes ni la página principal.

const BASE_URL = process.env.POKEAPI_BASE_URL ?? "https://pokeapi.co/api/v2";

// Los datos de PokéAPI casi nunca cambian los cacheamos 24 horas tuki
const REVALIDATE_SECONDS = 60 * 60 * 24;

// Tipos de las respuestas crudas de la API 
// Solo declaramos los campos que usamos y TypeScript ignora el resto.

type PokemonListResponse = {
  count: number;
  results: { name: string; url: string }[];
};

type PokemonResponse = {
  id: number;
  name: string;
  types: { slot: number; type: { name: string } }[];
};

//  Tipos propios de la app  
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

// guarda el status http para saber si fue 404, 500, etc.
export class PokeApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PokeApiError";
  }
}

// helpers internos

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  // fetch no lanza error con 404 o 500, hay que revisar res.ok
  if (!res.ok) {
    throw new PokeApiError(
      `PokéAPI respondió ${res.status} en ${path}`,
      res.status,
    );
  }

  return res.json() as Promise<T>;
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function toCard(data: PokemonResponse): PokemonCard {
  return {
    id: data.id,
    name: data.name,
    image: artworkUrl(data.id),
    // slot 1 es el tipo primario
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
  };
}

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

  // el listado solo trae nombre y url
  const list = await fetchJson<PokemonListResponse>(
    `/pokemon?limit=${limit}&offset=${offset}`,
  );

  // detalle de cada uno en paralelo para sacar tipos e imagen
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
