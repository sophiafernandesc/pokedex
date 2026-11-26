type PokedexStatusProps = {
  status: 'loading' | 'error'
  onRetry: () => void
}

/**
 * Ocupa a tela inferior enquanto os dados não chegam da API:
 * "carregando" ou erro com opção de tentar de novo.
 */
export default function PokedexStatus({ status, onRetry }: PokedexStatusProps) {
  if (status === 'loading') {
    return (
      <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <span aria-hidden="true" className="sprite-placeholder h-16 w-16 opacity-70 motion-safe:animate-pulse" />
        <p className="text-sm font-bold text-ink-mid">Loading the Pokédex…</p>
      </div>
    )
  }

  return (
    <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <span aria-hidden="true" className="sprite-placeholder h-16 w-16 opacity-70" />
      <p className="text-sm font-bold text-ink-mid">Couldn't reach the Pokédex server.</p>
      <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
        Make sure the API is running and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded border border-edge-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:bg-panel"
      >
        Try again
      </button>
    </div>
  )
}
