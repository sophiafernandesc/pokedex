import { useRef, useState } from 'react'
import type { Pokemon } from '../types/pokedex'

type PokemonActionsProps = {
  pokemon: Pokemon
  onEdit: (pokemon: Pokemon) => void
  /** Exclui pela API; se rejeitar, a mensagem de erro aparece na confirmação. */
  onRelease: (pokemon: Pokemon) => Promise<void>
}

type ReleaseStep = 'idle' | 'confirming' | 'releasing' | 'error'

const buttonClassName =
  'rounded border px-2.5 py-1 text-xs font-bold transition disabled:opacity-60'

/**
 * Botões Edit e Release dos detalhes. "Release" é o termo de HeartGold/SoulSilver
 * para soltar um Pokémon do PC; a confirmação fica no próprio painel, sem
 * window.confirm, que bloqueia a página e foge do visual.
 *
 * Use com `key={pokemon.id}`: trocar de Pokémon reinicia a confirmação.
 */
export default function PokemonActions({ pokemon, onEdit, onRelease }: PokemonActionsProps) {
  const [step, setStep] = useState<ReleaseStep>('idle')
  const releaseButtonRef = useRef<HTMLButtonElement>(null)

  async function handleConfirm() {
    setStep('releasing')
    try {
      await onRelease(pokemon)
      // Em caso de sucesso, o App limpa a seleção e este componente sai da tela.
    } catch (error) {
      console.warn('Could not release the Pokémon:', error)
      setStep('error')
    }
  }

  if (step === 'idle') {
    return (
      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            onEdit(pokemon)
          }}
          aria-label={`Edit ${pokemon.name}`}
          className={`${buttonClassName} border-edge-strong bg-surface text-ink-soft hover:bg-panel`}
        >
          Edit
        </button>
        <button
          ref={releaseButtonRef}
          type="button"
          onClick={() => {
            setStep('confirming')
          }}
          aria-label={`Release ${pokemon.name}`}
          className={`${buttonClassName} border-accent bg-surface text-accent-text hover:bg-panel`}
        >
          Release
        </button>
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby="release-question"
      className="mt-2 rounded border border-accent bg-surface px-2.5 py-2"
    >
      <p id="release-question" className="text-xs font-semibold text-ink">
        Release {pokemon.name}? This can't be undone.
      </p>
      {step === 'error' && (
        <p role="alert" className="mt-1 text-[0.7rem] font-semibold text-accent-text">
          Couldn't reach the Pokédex server. Try again.
        </p>
      )}

      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          // Foco na opção segura: Enter por engano não exclui nada.
          autoFocus
          disabled={step === 'releasing'}
          onClick={() => {
            setStep('idle')
            // Devolve o foco ao botão que abriu a confirmação.
            requestAnimationFrame(() => releaseButtonRef.current?.focus())
          }}
          className={`${buttonClassName} border-edge-strong bg-surface text-ink-soft hover:bg-panel`}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={step === 'releasing'}
          onClick={() => {
            void handleConfirm()
          }}
          className={`${buttonClassName} border-accent-dark bg-accent text-accent-ink hover:bg-accent-dark`}
        >
          {step === 'releasing' ? 'Releasing…' : 'Release'}
        </button>
      </div>
    </div>
  )
}
