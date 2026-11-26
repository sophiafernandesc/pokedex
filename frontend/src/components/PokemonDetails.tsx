import { usePokemonDescription } from '../hooks/usePokemonDescription'
import type { Pokemon } from '../types/pokedex'
import { formatPokedexNumber } from '../utils/pokemon'
import FavoriteButton from './FavoriteButton'
import PokemonSprite from './PokemonSprite'
import StatsPanel from './StatsPanel'
import TypeList from './TypeList'

type PokemonDetailsProps = {
  pokemon: Pokemon | null
  onEdit: (pokemon: Pokemon) => void
}

/**
 * Tela superior do console: detalhes do Pokémon selecionado.
 *
 * Número, nome, tipos e os seis atributos vêm da API (MongoDB).
 * A descrição é um complemento da PokéAPI
 */
export default function PokemonDetails({ pokemon, onEdit }: PokemonDetailsProps) {
  const { description, status } = usePokemonDescription(pokemon?.id ?? null)

  if (!pokemon) {
    return (
      <div className="screen-grid flex flex-1 flex-col items-center justify-center gap-4 px-5 py-8 text-center">
        <span aria-hidden="true" className="pokeball-emblem" />
        <div>
          <h2 className="text-lg font-semibold">Your next encounter</h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
            Pick a Pokémon on the bottom screen to see its stats here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="console-scroll min-h-0 flex-1 px-4 py-4 sm:px-5">
      <div className="flex items-start gap-4">
        <PokemonSprite pokemonId={pokemon.id} name={pokemon.name} size="large" />

        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-bold tabular-nums text-ink-faint">
            {formatPokedexNumber(pokemon.id)}
          </p>
          <div className="flex items-center gap-1">
            <h2 className="text-2xl font-bold leading-tight text-ink">{pokemon.name}</h2>
            <FavoriteButton pokemonId={pokemon.id} name={pokemon.name} />
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            <TypeList types={pokemon.types} />
          </div>

          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                onEdit(pokemon)
              }}
              aria-label={`Edit ${pokemon.name}`}
              className="rounded border border-edge-strong bg-surface px-2.5 py-1 text-xs font-bold text-ink-soft transition hover:bg-panel"
            >
              Edit
            </button>
          </div>

          <p className="mt-3 min-h-[2.5rem] text-xs leading-relaxed text-ink-muted">
            {status === 'loading' && <span className="italic text-ink-dim">Asking the PokéAPI…</span>}
            {status === 'success' && description !== null && description}
            {status === 'success' && description === null && (
              <span className="italic text-ink-dim">The PokéAPI has no description for this Pokémon.</span>
            )}
            {status === 'error' && (
              <span className="italic text-ink-dim">
                Description unavailable — no connection to the PokéAPI. The stats below come from the Pokédex server.
              </span>
            )}
          </p>
        </div>
      </div>

      <StatsPanel pokemon={pokemon} />
    </div>
  )
}
