import type { Pokemon, PokemonType, StatKey } from '../types/pokedex'

/** Maior valor de atributo da primeira geração (HP 250 de Chansey), com folga. */
export const MAX_STAT = 255

/** Ordem e rótulos dos seis atributos obrigatórios. */
export const STAT_LABELS: { key: StatKey; label: string; short: string }[] = [
  { key: 'hp', label: 'HP', short: 'HP' },
  { key: 'attack', label: 'Attack', short: 'ATK' },
  { key: 'defense', label: 'Defense', short: 'DEF' },
  { key: 'specialAttack', label: 'Special Attack', short: 'SP.ATK' },
  { key: 'specialDefense', label: 'Special Defense', short: 'SP.DEF' },
  { key: 'speed', label: 'Speed', short: 'SPD' },
]

export const SORT_OPTIONS = [
  { value: 'id', label: 'Number' },
  { value: 'name', label: 'Name' },
  { value: 'hp', label: 'HP' },
  { value: 'attack', label: 'Attack' },
  { value: 'defense', label: 'Defense' },
  { value: 'specialAttack', label: 'Special Attack' },
  { value: 'specialDefense', label: 'Special Defense' },
  { value: 'speed', label: 'Speed' },
  { value: 'total', label: 'Stat total' },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]['value']

/** Formata o número da Pokédex como no jogo: 1 -> "#001". */
export function formatPokedexNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`
}

export function statTotal(pokemon: Pokemon): number {
  return Object.values(pokemon.stats).reduce((total, value) => total + value, 0)
}

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

/**
 * Pesquisa por nome ou por número.
 * - Texto: trecho do nome, sem diferenciar maiúsculas nem acentos.
 * - Número: o ID exato, então "25", "#25" e "#025" encontram Pikachu.
 */
function matchesQuery(pokemon: Pokemon, query: string): boolean {
  if (!query.trim()) {
    return true
  }

  if (normalize(pokemon.name).includes(normalize(query))) {
    return true
  }

  // Número exato, aceitando "25", "#25" e "#025".
  const digits = query.trim().replace(/^#/, '')
  return /^\d+$/.test(digits) && Number(digits) === pokemon.id
}

function matchesType(pokemon: Pokemon, typeId: number | null): boolean {
  return typeId === null || pokemon.types.some((type) => type.id === typeId)
}

function compare(a: Pokemon, b: Pokemon, sortBy: SortValue): number {
  switch (sortBy) {
    case 'id':
      return a.id - b.id
    case 'name':
      return a.name.localeCompare(b.name, 'en')
    case 'total':
      return statTotal(b) - statTotal(a) || a.id - b.id
    default:
      // Atributos numéricos: do maior para o menor, com o ID como desempate.
      return b.stats[sortBy] - a.stats[sortBy] || a.id - b.id
  }
}

/**
 * Aplica pesquisa, filtro de tipo e ordenação em uma única passagem.
 * Estado derivado: nada aqui é guardado em `useState`.
 */
export function selectPokemon(
  pokemonList: Pokemon[],
  { query, typeId, sortBy }: { query: string; typeId: number | null; sortBy: SortValue },
): Pokemon[] {
  return pokemonList
    .filter((pokemon) => matchesQuery(pokemon, query) && matchesType(pokemon, typeId))
    .sort((a, b) => compare(a, b, sortBy))
}

/**
 * Agrupa IDs repetidos preservando a informação dos dados:
 * os três Venonat de Koga viram uma entrada com `count: 3`.
 */
export function groupPokemonIds(pokemonIds: number[]): { id: number; count: number }[] {
  const counts = new Map<number, number>()
  for (const id of pokemonIds) {
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return [...counts].map(([id, count]) => ({ id, count }))
}

/** Índice por ID para resolver os `pokemonIds` dos treinadores em O(1). */
export function indexPokemonById(pokemonList: Pokemon[]): Map<number, Pokemon> {
  return new Map(pokemonList.map((pokemon) => [pokemon.id, pokemon]))
}

/**
 * Tipos oferecidos no filtro: a ordem vem da API, mas mantemos apenas os
 * tipos que algum Pokémon realmente possui (a coleção também tem
 * "Typeless" e "Dark", que nenhum Pokémon de Kanto usa).
 */
export function filterableTypes(types: PokemonType[], pokemonList: Pokemon[]): PokemonType[] {
  const usedTypeIds = new Set(pokemonList.flatMap((pokemon) => pokemon.types.map((type) => type.id)))
  return types.filter((type) => usedTypeIds.has(type.id))
}
