import type { PokedexData, Pokemon, PokemonType, Trainer } from '../types/pokedex'

/**
 * Cliente da API Spring Boot (backend/), que lê os dados do MongoDB.
 * O endereço vem de VITE_API_URL; sem ela, usa a API local padrão.
 */
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '')

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { signal })
  if (!response.ok) {
    throw new Error(`API respondeu ${response.status} em ${path}`)
  }
  return (await response.json()) as T
}

/** Carrega Pokémon, tipos e treinadores em paralelo: o mesmo conteúdo que antes vinha do JSON. */
export async function fetchPokedex(signal?: AbortSignal): Promise<PokedexData> {
  const [pokemon, types, trainers] = await Promise.all([
    getJson<Pokemon[]>('/pokemons', signal),
    getJson<PokemonType[]>('/types', signal),
    getJson<Trainer[]>('/trainers', signal),
  ])
  return { pokemon, types, trainers }
}
