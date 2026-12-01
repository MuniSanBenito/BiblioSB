'use client'

// Prestar un material y actuar sobre cada abierto del socio.
import { anular, devolver, prestar, renovar } from '@/app/(frontend)/panel/prestamos/actions'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from '../material-circulacion/material-circulacion.module.css'

export type AbiertoRow = {
  id: string
  label: string
}

type SocioCirculacionProps = {
  socioId: string
  puedePrestar: boolean
  abiertos: AbiertoRow[]
}

export function SocioCirculacion({ socioId, puedePrestar, abiertos }: SocioCirculacionProps) {
  const router = useRouter()
  const [numero, setNumero] = useState('')
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const run = (fn: () => Promise<{ ok: true } | { ok: false; message: string }>, okMsg: string) => {
    if (pending) return
    setToast(null)
    startTransition(async () => {
      const result = await fn()
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      setToast({ kind: 'ok', message: okMsg })
      router.refresh()
    })
  }

  const handlePrestar = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!event.currentTarget.reportValidity()) return
    run(() => prestar({ socioId, numeroRegistro: numero }), 'Préstamo registrado.')
  }

  return (
    <div className={styles.form}>
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      {puedePrestar ? (
        <form className={styles.fieldset} method="post" onSubmit={handlePrestar}>
          <p className={styles.legend}>Prestar material</p>
          <TextField
            id="numero-registro"
            label="Nº de registro"
            name="numero_registro"
            type="text"
            autoComplete="off"
            value={numero}
            onChange={setNumero}
            required
            inputMode="numeric"
            enterKeyHint="done"
          />
          <ToolbarButton type="submit" disabled={pending}>
            Prestar
          </ToolbarButton>
        </form>
      ) : null}
      {abiertos.map((abierto) => (
        <fieldset key={abierto.id} className={styles.fieldset}>
          <legend className={styles.legend}>{abierto.label}</legend>
          <div className={styles.actions}>
            <ToolbarButton
              type="button"
              disabled={pending}
              onClick={() => run(() => renovar(abierto.id), 'Renovación registrada.')}
            >
              Renovar
            </ToolbarButton>
            <ToolbarButton
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => devolver(abierto.id), 'Devolución registrada.')}
            >
              Devolver
            </ToolbarButton>
            <ToolbarButton
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => anular(abierto.id), 'Préstamo anulado.')}
            >
              Anular
            </ToolbarButton>
          </div>
        </fieldset>
      ))}
    </div>
  )
}
