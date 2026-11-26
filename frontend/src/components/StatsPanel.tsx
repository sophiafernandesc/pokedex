import type { Pokemon } from '../types/pokedex'
import { STAT_LABELS, statTotal } from '../utils/pokemon'
import StatBar from './StatBar'

type StatsPanelProps = {
  pokemon: Pokemon
}

/** Os seis atributos com total; usado nos detalhes e na prévia do formulário. */
export default function StatsPanel({ pokemon }: StatsPanelProps) {
  return (
    <div className="mt-4 border-t border-edge pt-3">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
          Stats
        </h3>
        <p className="font-mono text-[0.65rem] font-bold tabular-nums text-ink-muted">
          Total {statTotal(pokemon)}
        </p>
      </div>

      <div className="space-y-1.5">
        {STAT_LABELS.map((stat) => (
          <StatBar key={stat.key} label={stat.label} value={pokemon.stats[stat.key]} />
        ))}
      </div>
    </div>
  )
}
