import type { ReactNode } from 'react'

type FormFieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  /** Recebe os atributos de acessibilidade que ligam o campo à mensagem de erro/dica. */
  children: (fieldProps: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}

/**
 * Rótulo + campo + mensagem. O erro aparece em texto (não só na cor da borda)
 * e é anunciado por leitores de tela via aria-describedby.
 */
export default function FormField({ id, label, error, hint, children }: FormFieldProps) {
  const messageId = error || hint ? `${id}-message` : undefined

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
        {label}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': messageId })}
      {(error || hint) && (
        <p id={messageId} className={`text-[0.7rem] leading-snug ${error ? 'font-semibold text-accent-text' : 'text-ink-faint'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
