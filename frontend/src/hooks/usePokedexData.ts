import { useCallback, useEffect, useState } from 'react'
import { fetchPokedex } from '../services/api'
import type { PokedexData } from '../types/pokedex'

export type PokedexDataState = {
  /** null enquanto carrega ou se a API falhou. */
  data: PokedexData | null
  status: 'loading' | 'success' | 'error'
  retry: () => void
}

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'success'; data: PokedexData }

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

  return {
    data: state.status === 'success' ? state.data : null,
    status: state.status,
    retry,
  }
}
