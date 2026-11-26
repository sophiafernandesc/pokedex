import { useState, type FormEvent } from 'react'
import { ApiError } from '../services/api'
import type { PokemonType, StatKey } from '../types/pokedex'
import { TYPELESS_ID, type PokemonDraft } from '../utils/draft'
import { STAT_LABELS, formatPokedexNumber } from '../utils/pokemon'
import FormField from './FormField'

type PokemonFormProps = {
  draft: PokemonDraft
  types: PokemonType[]
  onDraftChange: (draft: PokemonDraft) => void
  /** Envia para a API; se rejeitar com ApiError, os erros aparecem no formulário. */
  onSubmit: (draft: PokemonDraft) => Promise<void>
  onCancel: () => void
}

/** Rótulos usados para completar as mensagens da API ("is required" -> "Name is required"). */
const FIELD_LABELS: Record<string, string> = {
  id: 'Number',
  name: 'Name',
  typeIds: 'Types',
  ...Object.fromEntries(STAT_LABELS.map((stat) => [`stats.${stat.key}`, stat.label])),
}

function inputClassName(error?: string): string {
  return `w-full rounded border bg-surface px-2 py-1.5 text-sm text-ink shadow-inner read-only:bg-panel read-only:text-ink-muted ${
    error ? 'border-accent' : 'border-edge-strong'
  }`
}

/**
 * Aba Edit da tela inferior: cadastro e edição de um Pokémon.
 * A validação é a do backend; o formulário só exibe os erros que ele devolve.
 */
export default function PokemonForm({ draft, types, onDraftChange, onSubmit, onCancel }: PokemonFormProps) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = draft.mode === 'edit'
  const typeOptions = types.filter((type) => type.id !== TYPELESS_ID)

  function setStat(key: StatKey, value: string) {
    onDraftChange({ ...draft, stats: { ...draft.stats, [key]: value } })
  }

  function setType(slot: 0 | 1, value: string) {
    const typeIds: [string, string] = [...draft.typeIds]
    typeIds[slot] = value
    onDraftChange({ ...draft, typeIds })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setFieldErrors({})
    setFormError(null)

    try {
      await onSubmit(draft)
      // Em caso de sucesso o App fecha o formulário, então não há estado a atualizar aqui.
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setFieldErrors({ id: error.message })
        setFormError('Check the highlighted fields.')
      } else if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(error.fieldErrors).map(([field, message]) => [field, `${FIELD_LABELS[field] ?? field} ${message}`]),
          ),
        )
        setFormError('Check the highlighted fields.')
      } else if (error instanceof ApiError) {
        setFormError(error.message)
      } else {
        console.warn('Could not save the Pokémon:', error)
        setFormError("Couldn't reach the Pokédex server. Try again.")
      }
      setIsSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="console-scroll min-h-0 flex-1 space-y-3 p-3">
      <h2 className="text-sm font-bold text-ink">
        {isEditing ? `Editing ${formatPokedexNumber(Number(draft.id))}` : 'New Pokémon'}
      </h2>

      {formError && (
        <p role="alert" className="rounded border border-accent bg-surface px-2.5 py-1.5 text-xs font-semibold text-accent-text">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-[6rem_1fr] gap-2">
        <FormField
          id="pokemon-id"
          label="Number"
          error={fieldErrors.id}
          hint={isEditing ? "Can't change" : undefined}
        >
          {(fieldProps) => (
            <input
              {...fieldProps}
              type="number"
              inputMode="numeric"
              min={1}
              readOnly={isEditing}
              value={draft.id}
              onChange={(event) => {
                onDraftChange({ ...draft, id: event.target.value })
              }}
              className={inputClassName(fieldErrors.id)}
            />
          )}
        </FormField>

        <FormField id="pokemon-name" label="Name" error={fieldErrors.name}>
          {(fieldProps) => (
            <input
              {...fieldProps}
              type="text"
              maxLength={30}
              autoComplete="off"
              value={draft.name}
              onChange={(event) => {
                onDraftChange({ ...draft, name: event.target.value })
              }}
              className={inputClassName(fieldErrors.name)}
            />
          )}
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {([0, 1] as const).map((slot) => {
          const otherSlot = slot === 0 ? 1 : 0
          return (
            <FormField
              key={slot}
              id={`pokemon-type-${slot + 1}`}
              label={slot === 0 ? 'Type 1' : 'Type 2'}
              error={slot === 0 ? fieldErrors.typeIds : undefined}
            >
              {(fieldProps) => (
                <select
                  {...fieldProps}
                  value={draft.typeIds[slot]}
                  onChange={(event) => {
                    setType(slot, event.target.value)
                  }}
                  className={inputClassName(slot === 0 ? fieldErrors.typeIds : undefined)}
                >
                  <option value="">None</option>
                  {/* O mesmo tipo não pode aparecer nos dois campos. */}
                  {typeOptions
                    .filter((type) => String(type.id) !== draft.typeIds[otherSlot])
                    .map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                </select>
              )}
            </FormField>
          )
        })}
      </div>

      <fieldset>
        <legend className="mb-1 font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
          Stats (1–255)
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {STAT_LABELS.map((stat) => {
            const error = fieldErrors[`stats.${stat.key}`]
            return (
              <FormField key={stat.key} id={`pokemon-stat-${stat.key}`} label={stat.label} error={error}>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={255}
                    value={draft.stats[stat.key]}
                    onChange={(event) => {
                      setStat(stat.key, event.target.value)
                    }}
                    className={inputClassName(error)}
                  />
                )}
              </FormField>
            )
          })}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2 border-t border-edge pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-edge-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:bg-panel"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded border border-accent-dark bg-accent px-3 py-1.5 text-xs font-bold text-accent-ink transition hover:bg-accent-dark disabled:opacity-60"
        >
          {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add to Pokédex'}
        </button>
      </div>
    </form>
  )
}
