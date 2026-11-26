/**
 * Contratos de dados da Pokédex.
 * Espelham as respostas da API Spring Boot (GET /api/pokemons, /api/types
 * e /api/trainers), cujos dados vêm do MongoDB populado pelo Script_Pokedex.sql.
 */

export type PokemonType = {
  id: number
  name: string
}

export type PokemonStats = {
  hp: number
  attack: number
  defense: number
  specialAttack: number
  specialDefense: number
  speed: number
}

/** Chaves dos seis atributos obrigatórios. */
export type StatKey = keyof PokemonStats

export type Pokemon = {
  id: number
  name: string
  stats: PokemonStats
  /** Pode ser uma lista vazia: no Script_Pokedex.sql, Mew (151) não possui tipos. */
  types: PokemonType[]
}

export type Trainer = {
  id: number
  name: string
  badges: number
  /** Pode conter IDs repetidos (Koga e Lance) e IDs de Pokémon já excluídos pela API. */
  pokemonIds: number[]
}

export type PokedexData = {
  types: PokemonType[]
  pokemon: Pokemon[]
  trainers: Trainer[]
}
