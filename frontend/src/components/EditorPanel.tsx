import type { PokemonType } from '../types/pokedex'
import type { PokemonDraft } from '../utils/draft'
import PokemonForm from './PokemonForm'

type EditorPanelProps = {
  draft: PokemonDraft | null
  types: PokemonType[]
  onDraftChange: (draft: PokemonDraft) => void
  onSubmit: (draft: PokemonDraft) => Promise<void>
  onCancel: () => void
  onCreate: () => void
}

/** Conteúdo da aba Edit: o formulário, ou um convite quando não há rascunho aberto. */
export default function EditorPanel({ draft, onCreate, ...formProps }: EditorPanelProps) {
  if (!draft) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <span aria-hidden="true" className="sprite-placeholder h-16 w-16 opacity-70" />
        <p className="text-sm font-bold text-ink-mid">Nothing to edit.</p>
        <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
          Pick a Pokémon and press Edit on the top screen, or register a new one.
        </p>
        <button
          type="button"
          onClick={onCreate}
          className="rounded border border-edge-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:bg-panel"
        >
          + New Pokémon
        </button>
      </div>
    )
  }

  // A key recria o formulário (e limpa os erros) ao trocar de Pokémon.
  return <PokemonForm key={`${draft.mode}-${draft.mode === 'edit' ? draft.id : 'new'}`} draft={draft} {...formProps} />
}
