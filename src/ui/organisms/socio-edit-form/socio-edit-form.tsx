'use client'

// Edición de datos de biblioteca del socio (no datos vivos de persona).
import { updateSocio } from '@/app/(frontend)/panel/socios/actions'
import { Button } from '@/ui/atoms/button/button'
import { Checkbox } from '@/ui/atoms/checkbox/checkbox'
import { SelectField } from '@/ui/molecules/select-field/select-field'
import { TextareaField } from '@/ui/molecules/textarea-field/textarea-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from './socio-edit-form.module.css'

type GrupoOption = { id: string; nombre: string }

type SocioEditFormProps = {
  id: string
  grupo: string
  notas: string
  activo: boolean
  grupos: GrupoOption[]
}

export function SocioEditForm({ id, grupo, notas, activo, grupos }: SocioEditFormProps) {
  const [grupoValue, setGrupoValue] = useState(grupo)
  const [notasValue, setNotasValue] = useState(notas)
  const [activoValue, setActivoValue] = useState(activo)
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    if (!event.currentTarget.reportValidity()) return

    setToast(null)
    startTransition(async () => {
      const result = await updateSocio(id, {
        grupo: grupoValue,
        notas: notasValue,
        activo: activoValue,
      })
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      setToast({ kind: 'ok', message: 'Cambios guardados.' })
    })
  }

  return (
    <form
      className={styles.form}
      method="post"
      aria-labelledby="socio-biblioteca-titulo"
      aria-busy={pending}
      onSubmit={handleSubmit}
    >
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend} id="socio-biblioteca-titulo">
          Datos de biblioteca
        </legend>
        <SelectField
          id="socio-grupo"
          label="Grupo"
          name="grupo"
          required
          options={grupos.map((item) => ({ value: item.id, label: item.nombre }))}
          value={grupoValue}
          onChange={setGrupoValue}
        />
        <TextareaField
          id="socio-notas"
          label="Notas"
          name="notas"
          value={notasValue}
          onChange={setNotasValue}
        />
        <Checkbox id="socio-activo" name="activo" checked={activoValue} onChange={setActivoValue}>
          Socio activo
        </Checkbox>
        <Button disabled={pending}>{pending ? 'Guardando' : 'Guardar'}</Button>
      </fieldset>
    </form>
  )
}
