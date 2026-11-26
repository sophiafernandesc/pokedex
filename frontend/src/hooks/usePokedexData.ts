import { useCallback, useEffect, useState } from 'react'
import { ApiError, createPokemon, deletePokemon, fetchPokedex, updatePokemon } from '../services/api'
import type { PokedexData, Pokemon, PokemonRequest } from '../types/pokedex'

export type PokedexDataState = {
  /** null enquanto carrega ou se a API falhou. */
  data: PokedexData | null
  status: 'loading' | 'success' | 'error'
  retry: () => void
  /** Cadastra (POST) ou atualiza (PUT) e já reflete a resposta da API na lista. */
  savePokemon: (pokemon: PokemonRequest, mode: 'create' | 'edit') => Promise<Pokemon>
  /** Exclui (DELETE) e remove da lista local. */
  releasePokemon: (id: number) => Promise<void>
}

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'success'; data: PokedexData }

/** Substitui (ou insere) o Pokémon mantendo a lista ordenada por número, como a API devolve. */
function upsertPokemon(list: Pokemon[], saved: Pokemon): Pokemon[] {
  return [...list.filter((pokemon) => pokemon.id !== saved.id), saved].sort((a, b) => a.id - b.id)
}

/**
 * Busca os dados da Pokédex na API ao montar o app.
 * Em caso de falha, `retry` refaz a requisição.
 */
export function usePokedexData(): PokedexDataState {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchPokedex(controller.signal)
      .then((data) => {
        setState({ status: 'success', data })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }
        console.warn('Could not load the Pokédex from the API:', error)
        setState({ status: 'error' })
      })

    return () => {
      controller.abort()
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }, [])

  // Atualiza só a lista local com o que a API confirmou, sem recarregar tudo.
  const savePokemon = useCallback(async (pokemon: PokemonRequest, mode: 'create' | 'edit') => {
    const saved = mode === 'create' ? await createPokemon(pokemon) : await updatePokemon(pokemon)
    setState((current) =>
      current.status === 'success'
        ? { status: 'success', data: { ...current.data, pokemon: upsertPokemon(current.data.pokemon, saved) } }
        : current,
    )
    return saved
  }, [])

  const releasePokemon = useCallback(async (id: number) => {
    try {
      await deletePokemon(id)
    } catch (error) {
      // 404: já tinha sido excluído (outra aba, outra pessoa). O resultado desejado já existe.
      if (!(error instanceof ApiError && error.status === 404)) {
        throw error
      }
    }
    setState((current) =>
      current.status === 'success'
        ? {
            status: 'success',
            data: { ...current.data, pokemon: current.data.pokemon.filter((pokemon) => pokemon.id !== id) },
          }
        : current,
    )
  }, [])

  return {
    data: state.status === 'success' ? state.data : null,
    status: state.status,
    retry,
    savePokemon,
    releasePokemon,
  }
}
