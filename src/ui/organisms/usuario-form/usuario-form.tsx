'use client'

// Alta/edición de usuario del panel.
import { saveUsuario } from '@/app/(frontend)/panel/configuracion/actions'
import { Button } from '@/ui/atoms/button/button'
import { SelectField } from '@/ui/molecules/select-field/select-field'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from '../socio-edit-form/socio-edit-form.module.css'

type UsuarioFormProps = {
  id?: string
  name: string
  email: string
  role: 'admin' | 'mostrador'
}

export function UsuarioForm({ id, name, email, role }: UsuarioFormProps) {
  const router = useRouter()
  const [nameValue, setNameValue] = useState(name)
  const [emailValue, setEmailValue] = useState(email)
  const [password, setPassword] = useState('')
  const [roleValue, setRoleValue] = useState(role)
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    if (!event.currentTarget.reportValidity()) return

    setToast(null)
    startTransition(async () => {
      const result = await saveUsuario({
        id,
        name: nameValue,
        email: emailValue,
        password,
        role: roleValue,
      })
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      if (!id) {
        router.push(`/panel/configuracion/usuarios/${result.id}`)
        return
      }
      setPassword('')
      setToast({ kind: 'ok', message: 'Cambios guardados.' })
    })
  }

  return (
    <form className={styles.form} method="post" aria-busy={pending} onSubmit={handleSubmit}>
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>{id ? 'Editar usuario' : 'Nuevo usuario'}</legend>
        <TextField
          id="name"
          label="Nombre"
          name="name"
          type="text"
          autoComplete="name"
          value={nameValue}
          onChange={setNameValue}
          required
        />
        <TextField
          id="email"
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          value={emailValue}
          onChange={setEmailValue}
          required
        />
        <TextField
          id="password"
          label={id ? 'Nueva clave (opcional)' : 'Clave'}
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          required={!id}
        />
        <SelectField
          id="role"
          label="Rol"
          name="role"
          required
          options={[
            { value: 'admin', label: 'Administración' },
            { value: 'mostrador', label: 'Mostrador' },
          ]}
          value={roleValue}
          onChange={(value) => setRoleValue(value as 'admin' | 'mostrador')}
        />
        <Button disabled={pending}>{pending ? 'Guardando' : 'Guardar'}</Button>
      </fieldset>
    </form>
  )
}
