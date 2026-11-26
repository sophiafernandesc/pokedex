import type { PokedexData, Pokemon, PokemonRequest, PokemonType, Trainer } from '../types/pokedex'

/**
 * Cliente da API Spring Boot (backend/), que lê os dados do MongoDB.
 * O endereço vem de VITE_API_URL; sem ela, usa a API local padrão.
 */
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '')

/** Formato de erro da API (ProblemDetail, RFC 9457). */
type ProblemDetail = {
  status?: number
  detail?: string
  errors?: Record<string, string>
}

/**
 * Erro devolvido pela API. `fieldErrors` usa as chaves da validação do
 * backend: "name", "typeIds", "stats.hp"...
 */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init)

  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as ProblemDetail
    throw new ApiError(problem.detail ?? `API respondeu ${response.status} em ${path}`, response.status, problem.errors)
  }

  // 204 No Content (DELETE) não tem corpo.
  return (response.status === 204 ? undefined : await response.json()) as T
}

function sendJson<T>(method: 'POST' | 'PUT', path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/** Carrega Pokémon, tipos e treinadores em paralelo: o mesmo conteúdo que antes vinha do JSON. */
export async function fetchPokedex(signal?: AbortSignal): Promise<PokedexData> {
  const [pokemon, types, trainers] = await Promise.all([
    request<Pokemon[]>('/pokemons', { signal }),
    request<PokemonType[]>('/types', { signal }),
    request<Trainer[]>('/trainers', { signal }),
  ])
  return { pokemon, types, trainers }
}

export function createPokemon(pokemon: PokemonRequest): Promise<Pokemon> {
  return sendJson('POST', '/pokemons', pokemon)
}

export function updatePokemon(pokemon: PokemonRequest): Promise<Pokemon> {
  return sendJson('PUT', `/pokemons/${pokemon.id}`, pokemon)
}

export function deletePokemon(id: number): Promise<void> {
  return request<void>(`/pokemons/${id}`, { method: 'DELETE' })
}
