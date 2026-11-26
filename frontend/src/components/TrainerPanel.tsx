import type { Pokemon, Trainer } from '../types/pokedex'
import TrainerCard from './TrainerCard'

type TrainerPanelProps = {
  trainers: Trainer[]
  pokemonById: ReadonlyMap<number, Pokemon>
  selectedPokemonId: number | null
  onSelectPokemon: (pokemonId: number) => void
}

export default function TrainerPanel({
  trainers,
  pokemonById,
  selectedPokemonId,
  onSelectPokemon,
}: TrainerPanelProps) {
  return (
    <div className="console-scroll min-h-0 flex-1 space-y-2 p-3">
      {trainers.map((trainer) => (
        <TrainerCard
          key={trainer.id}
          trainer={trainer}
          pokemonById={pokemonById}
          selectedPokemonId={selectedPokemonId}
          onSelectPokemon={onSelectPokemon}
        />
      ))}
    </div>
  )
}
