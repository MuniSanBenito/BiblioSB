'use client'

// Vincula un socio legado de a un ciudadano.
import {
  searchCiudadanos,
  vincularCiudadano,
  type CiudadanoHit,
} from '@/app/(frontend)/panel/socios/actions'
import { Button } from '@/ui/atoms/button/button'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from '../socio-create-form/socio-create-form.module.css'

type SocioVincularFormProps = {
  id: string
}

export function SocioVincularForm({ id }: SocioVincularFormProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<CiudadanoHit[]>([])
  const [ciudadanoId, setCiudadanoId] = useState('')
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const handleSearch = () => {
    if (pending) return
    startTransition(async () => {
      const result = await searchCiudadanos(query)
      setHits(result)
      if (result.length === 0) {
        setToast({ kind: 'error', message: 'No hay ciudadanos con esa búsqueda.' })
      }
    })
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    if (!event.currentTarget.reportValidity()) return

    setToast(null)
    startTransition(async () => {
      const result = await vincularCiudadano(id, ciudadanoId)
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      router.refresh()
    })
  }

  return (
    <form
      className={styles.form}
      method="post"
      aria-labelledby="vincular-socio-titulo"
      aria-busy={pending}
      onSubmit={handleSubmit}
    >
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend} id="vincular-socio-titulo">
          Vincular ciudadano
        </legend>
        <div className={styles.searchRow}>
          <TextField
            id="vincular-q"
            label="Buscar ciudadano"
            name="vincular_q"
            type="text"
            autoComplete="off"
            value={query}
            onChange={setQuery}
            enterKeyHint="next"
          />
          <ToolbarButton
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={handleSearch}
          >
            Buscar
          </ToolbarButton>
        </div>
        {hits.length > 0 ? (
          <ul className={styles.hits}>
            {hits.map((hit) => (
              <li key={hit.id} className={styles.hit}>
                <input
                  id={`vincular-${hit.id}`}
                  type="radio"
                  name="ciudadano_id"
                  value={hit.id}
                  checked={ciudadanoId === hit.id}
                  required
                  onChange={() => setCiudadanoId(hit.id)}
                />
                <label htmlFor={`vincular-${hit.id}`}>
                  {hit.nombre} · {hit.numero_documento}
                </label>
              </li>
            ))}
          </ul>
        ) : null}
        <Button disabled={pending}>{pending ? 'Vinculando' : 'Vincular'}</Button>
      </fieldset>
    </form>
  )
}
