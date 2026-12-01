'use client'

// Alta/edición de catálogo con nombre y activo (notas opcional en departamentos).
import { saveNombreActivo } from '@/app/(frontend)/panel/configuracion/actions'
import { Button } from '@/ui/atoms/button/button'
import { Checkbox } from '@/ui/atoms/checkbox/checkbox'
import { TextareaField } from '@/ui/molecules/textarea-field/textarea-field'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from '../socio-edit-form/socio-edit-form.module.css'

type Collection = 'temas' | 'idiomas' | 'soportes' | 'departamentos'

type NombreActivoFormProps = {
  collection: Collection
  id?: string
  nombre: string
  activo: boolean
  notas?: string
  showNotas?: boolean
}

export function NombreActivoForm({
  collection,
  id,
  nombre,
  activo,
  notas = '',
  showNotas = false,
}: NombreActivoFormProps) {
  const router = useRouter()
  const [nombreValue, setNombreValue] = useState(nombre)
  const [activoValue, setActivoValue] = useState(activo)
  const [notasValue, setNotasValue] = useState(notas)
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    if (!event.currentTarget.reportValidity()) return

    setToast(null)
    startTransition(async () => {
      const result = await saveNombreActivo({
        collection,
        id,
        nombre: nombreValue,
        activo: activoValue,
        notas: notasValue,
      })
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      if (!id) {
        router.push(`/panel/configuracion/${collection}/${result.id}`)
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
        <legend className={styles.legend}>{id ? 'Editar' : 'Nuevo'}</legend>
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
        {showNotas ? (
          <TextareaField
            id="notas"
            label="Notas"
            name="notas"
            value={notasValue}
            onChange={setNotasValue}
          />
        ) : null}
        <Checkbox id="activo" name="activo" checked={activoValue} onChange={setActivoValue}>
          Activo
        </Checkbox>
        <Button disabled={pending}>{pending ? 'Guardando' : 'Guardar'}</Button>
      </fieldset>
    </form>
  )
}
