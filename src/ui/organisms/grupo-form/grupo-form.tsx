'use client'

// Alta/edición de grupo: nombre, tope, días y activo.
import { saveGrupo } from '@/app/(frontend)/panel/configuracion/actions'
import { Button } from '@/ui/atoms/button/button'
import { Checkbox } from '@/ui/atoms/checkbox/checkbox'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from '../socio-edit-form/socio-edit-form.module.css'

type GrupoFormProps = {
  id?: string
  nombre: string
  maximo_prestamos: string
  dias_prestamo: string
  activo: boolean
}

export function GrupoForm({ id, nombre, maximo_prestamos, dias_prestamo, activo }: GrupoFormProps) {
  const router = useRouter()
  const [nombreValue, setNombreValue] = useState(nombre)
  const [maximo, setMaximo] = useState(maximo_prestamos)
  const [dias, setDias] = useState(dias_prestamo)
  const [activoValue, setActivoValue] = useState(activo)
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    if (!event.currentTarget.reportValidity()) return

    setToast(null)
    startTransition(async () => {
      const result = await saveGrupo({
        id,
        nombre: nombreValue,
        maximo_prestamos: maximo,
        dias_prestamo: dias,
        activo: activoValue,
      })
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      if (!id) {
        router.push(`/panel/configuracion/grupos/${result.id}`)
        return
      }
      setToast({ kind: 'ok', message: 'Cambios guardados.' })
    })
  }

  return (
    <form className={styles.form} method="post" aria-busy={pending} onSubmit={handleSubmit}>
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>{id ? 'Editar grupo' : 'Nuevo grupo'}</legend>
        <TextField
          id="nombre"
          label="Nombre"
          name="nombre"
          type="text"
          autoComplete="off"
          value={nombreValue}
          onChange={setNombreValue}
          required
        />
        <TextField
          id="maximo_prestamos"
          label="Máximo de préstamos"
          name="maximo_prestamos"
          type="text"
          autoComplete="off"
          value={maximo}
          onChange={setMaximo}
          required
          inputMode="numeric"
        />
        <TextField
          id="dias_prestamo"
          label="Días de préstamo"
          name="dias_prestamo"
          type="text"
          autoComplete="off"
          value={dias}
          onChange={setDias}
          required
          inputMode="numeric"
        />
        <Checkbox id="activo" name="activo" checked={activoValue} onChange={setActivoValue}>
          Activo
        </Checkbox>
        <Button disabled={pending}>{pending ? 'Guardando' : 'Guardar'}</Button>
      </fieldset>
    </form>
  )
}
