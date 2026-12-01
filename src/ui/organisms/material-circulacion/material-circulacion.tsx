'use client'

// Prestar, renovar, devolver o anular desde la ficha de material.
import { anular, devolver, prestar, renovar } from '@/app/(frontend)/panel/prestamos/actions'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from './material-circulacion.module.css'

type MaterialCirculacionProps = {
  materialId: string
  puedePrestar: boolean
  prestamoAbiertoId?: string
}

export function MaterialCirculacion({
  materialId,
  puedePrestar,
  prestamoAbiertoId,
}: MaterialCirculacionProps) {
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
    run(() => prestar({ materialId, numeroSocioLegado: numero }), 'Préstamo registrado.')
  }

  if (!puedePrestar && !prestamoAbiertoId) return null

  return (
    <div className={styles.form}>
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      {puedePrestar ? (
        <form className={styles.fieldset} method="post" onSubmit={handlePrestar}>
          <p className={styles.legend}>Prestar</p>
          <TextField
            id="numero-socio-legado"
            label="Nº socio legado"
            name="numero_socio_legado"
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
      {prestamoAbiertoId ? (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Préstamo abierto</legend>
          <div className={styles.actions}>
            <ToolbarButton
              type="button"
              disabled={pending}
              onClick={() => run(() => renovar(prestamoAbiertoId), 'Renovación registrada.')}
            >
              Renovar
            </ToolbarButton>
            <ToolbarButton
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => devolver(prestamoAbiertoId), 'Devolución registrada.')}
            >
              Devolver
            </ToolbarButton>
            <ToolbarButton
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => anular(prestamoAbiertoId), 'Préstamo anulado.')}
            >
              Anular
            </ToolbarButton>
          </div>
        </fieldset>
      ) : null}
    </div>
  )
}
