'use client'

// Alta: persona (ciudadano) o área (departamento).
import {
  createSocio,
  searchCiudadanos,
  type CiudadanoHit,
} from '@/app/(frontend)/panel/socios/actions'
import { Button } from '@/ui/atoms/button/button'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { SelectField } from '@/ui/molecules/select-field/select-field'
import { TextareaField } from '@/ui/molecules/textarea-field/textarea-field'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from './socio-create-form.module.css'

type Option = { id: string; nombre: string }

type SocioCreateFormProps = {
  grupos: Option[]
  departamentos: Option[]
}

export function SocioCreateForm({ grupos, departamentos }: SocioCreateFormProps) {
  const router = useRouter()
  const [vinculo, setVinculo] = useState<'ciudadano' | 'departamento'>('ciudadano')
  const [grupo, setGrupo] = useState(grupos[0]?.id ?? '')
  const [departamento, setDepartamento] = useState(departamentos[0]?.id ?? '')
  const [notas, setNotas] = useState('')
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
      const result = await createSocio({
        vinculo,
        ciudadano_id: ciudadanoId,
        departamento,
        grupo,
        notas,
      })
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      router.push(`/panel/socios/${result.id}`)
    })
  }

  return (
    <form
      className={styles.form}
      method="post"
      aria-labelledby="nuevo-socio-titulo"
      aria-busy={pending}
      onSubmit={handleSubmit}
    >
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Vínculo</legend>
        <SelectField
          id="vinculo"
          label="Tipo"
          name="vinculo"
          required
          options={[
            { value: 'ciudadano', label: 'Ciudadano' },
            { value: 'departamento', label: 'Departamento' },
          ]}
          value={vinculo}
          onChange={(value) => setVinculo(value as 'ciudadano' | 'departamento')}
        />
        {vinculo === 'ciudadano' ? (
          <>
            <div className={styles.searchRow}>
              <TextField
                id="ciudadano-q"
                label="Buscar ciudadano"
                name="ciudadano_q"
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
              <Link className={styles.nuevo} href="/panel/ciudadanos/nuevo">
                Nuevo ciudadano
              </Link>
            </div>
            {hits.length > 0 ? (
              <ul className={styles.hits}>
                {hits.map((hit) => (
                  <li key={hit.id} className={styles.hit}>
                    <input
                      id={`ciudadano-${hit.id}`}
                      type="radio"
                      name="ciudadano_id"
                      value={hit.id}
                      checked={ciudadanoId === hit.id}
                      required={vinculo === 'ciudadano'}
                      onChange={() => setCiudadanoId(hit.id)}
                    />
                    <label htmlFor={`ciudadano-${hit.id}`}>
                      {hit.nombre} · {hit.numero_documento}
                    </label>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <SelectField
            id="departamento"
            label="Departamento"
            name="departamento"
            required
            options={departamentos.map((item) => ({ value: item.id, label: item.nombre }))}
            value={departamento}
            onChange={setDepartamento}
          />
        )}
        <SelectField
          id="grupo"
          label="Grupo"
          name="grupo"
          required
          options={grupos.map((item) => ({ value: item.id, label: item.nombre }))}
          value={grupo}
          onChange={setGrupo}
        />
        <TextareaField id="notas" label="Notas" name="notas" value={notas} onChange={setNotas} />
        <Button disabled={pending}>{pending ? 'Guardando' : 'Crear socio'}</Button>
      </fieldset>
    </form>
  )
}
