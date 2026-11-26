import type { Pokemon } from '../types/pokedex'
import { formatPokedexNumber } from '../utils/pokemon'
import PokemonSprite from './PokemonSprite'
import StatsPanel from './StatsPanel'
import TypeList from './TypeList'

type PokemonPreviewProps = {
  pokemon: Pokemon
  mode: 'create' | 'edit'
}

/**
 * Tela superior enquanto o formulário da aba Edit está aberto:
 * mostra o rascunho com o mesmo visual dos detalhes, a cada tecla.
 */
export default function PokemonPreview({ pokemon, mode }: PokemonPreviewProps) {
  return (
    <div className="console-scroll min-h-0 flex-1 px-4 py-4 sm:px-5">
      <div className="flex items-start gap-4">
        {pokemon.id > 0 ? (
          <PokemonSprite decorative pokemonId={pokemon.id} name={pokemon.name} size="large" />
        ) : (
          <span aria-hidden="true" className="sprite-placeholder h-28 w-28 shrink-0 sm:h-32 sm:w-32" />
        )}

        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-bold tabular-nums text-ink-faint">
            {pokemon.id > 0 ? formatPokedexNumber(pokemon.id) : '#???'}
          </p>
          <h2 className="break-words text-2xl font-bold leading-tight text-ink">
            {pokemon.name || <span className="italic text-ink-dim">Unnamed</span>}
          </h2>

          <div className="mt-2 flex flex-wrap gap-1">
            <TypeList types={pokemon.types} />
          </div>

          <p className="mt-3 text-xs italic leading-relaxed text-ink-dim">
            {mode === 'create' ? 'New entry.' : 'Editing.'} This preview updates as you type. Nothing is saved
            until you press Save.
          </p>
        </div>
      </div>

      <StatsPanel pokemon={pokemon} />
    </div>
  )
}
