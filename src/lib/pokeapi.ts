// acceso a pokeapi 
// todas las llamadas a PokéAPI pasan por este archivo; si la API cambia, solo se edita aquí
// se toca solo un archivo si llaman a pokeapi, no hay que tocar los componentes ni la página principal.

import type { ListParams } from "./list-params";

const BASE_URL = process.env.POKEAPI_BASE_URL ?? "https://pokeapi.co/api/v2";

// Los datos de PokéAPI casi nunca cambian los cacheamos 24 horas tuki
const REVALIDATE_SECONDS = 60 * 60 * 24;

// lo que se acepta como id o nombre antes de armar la url
const ID_OR_NAME = /^[a-z0-9-]+$/;

// Tipos de las respuestas crudas de la API 
// Solo declaramos los campos que usamos y TypeScript ignora el resto.

type PokemonListResponse = {
  count: number;
  results: { name: string; url: string }[];
};

type TypeResponse = {
  pokemon: { pokemon: { name: string } }[];
};

type PokemonResponse = {
  id: number;
  name: string;
  types: { slot: number; type: { name: string } }[];
  height: number;
  weight: number;
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  stats: { base_stat: number; stat: { name: string } }[];
};

//  Tipos propios de la app  
// Es lo que entienden nuestros componentes (más simple que la respuesta cruda).

export type PokemonCard = {
  id: number;
  name: string;
  image: string;
  types: string[];
};

export type PokemonDetail = PokemonCard & {
  heightM: number;
  weightKg: number;
  abilities: { name: string; hidden: boolean }[];
  stats: { name: string; value: number }[];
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

// la api manda la altura en decímetros y el peso en hectogramos
function toDetail(data: PokemonResponse): PokemonDetail {
  return {
    ...toCard(data),
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    abilities: data.abilities.map((a) => ({
      name: a.ability.name.replace(/-/g, " "),
      hidden: a.is_hidden,
    })),
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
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

// la API no pagina /type, devuelve todos juntos: se corta la página aquí
export async function getPokemonByType(
  type: string,
  page: number,
  limit: number,
): Promise<PokemonPage> {
  const data = await fetchJson<TypeResponse>(`/type/${type}`);
  const names = data.pokemon.map((p) => p.pokemon.name);
  const offset = (page - 1) * limit;

  const items = await Promise.all(
    names.slice(offset, offset + limit).map(getPokemonCard),
  );

  return {
    items,
    total: names.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(names.length / limit)),
  };
}

// null significa "no existe", cualquier otro error sí se propaga
export async function searchPokemon(
  query: string,
): Promise<PokemonCard | null> {
  // q termina dentro de la URL, así que solo pasan letras, números y guiones
  if (!ID_OR_NAME.test(query)) return null;

  try {
    return await getPokemonCard(query);
  } catch (error) {
    if (error instanceof PokeApiError && error.status === 404) return null;
    throw error;
  }
}

// null si el id no es válido o la api responde 404
export async function getPokemonDetail(
  idOrName: string,
): Promise<PokemonDetail | null> {
  const key = idOrName.toLowerCase();
  if (!ID_OR_NAME.test(key)) return null;

  try {
    return toDetail(await fetchJson<PokemonResponse>(`/pokemon/${key}`));
  } catch (error) {
    if (error instanceof PokeApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getPokemonList({
  page,
  limit,
  q,
  type,
}: ListParams): Promise<PokemonPage> {
  if (q) {
    const found = await searchPokemon(q);
    // si además hay tipo elegido, el resultado tiene que ser de ese tipo
    const items = found && (!type || found.types.includes(type)) ? [found] : [];
    return { items, total: items.length, page: 1, limit, totalPages: 1 };
  }
  if (type) return getPokemonByType(type, page, limit);
  return getPokemonPage(page, limit);
}
