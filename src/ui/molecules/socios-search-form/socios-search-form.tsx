// GET del listado de socios: nº legado y filtros de grupo/activo.
import { SearchInput } from '@/ui/atoms/search-input/search-input'
import { Select } from '@/ui/atoms/select/select'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import Link from 'next/link'
import styles from './socios-search-form.module.css'
import fieldStyles from '@/ui/molecules/select-field/select-field.module.css'

type GrupoOption = { id: string; nombre: string }

type SociosSearchFormProps = {
  q: string
  limit: number
  grupo: string
  activo: string
  grupos: GrupoOption[]
}

export function SociosSearchForm({ q, limit, grupo, activo, grupos }: SociosSearchFormProps) {
  const hintId = 'socios-search-hint'
  const inputId = 'socios-q'
  const canClear = Boolean(q || grupo || activo)

  const clearParams = new URLSearchParams()
  clearParams.set('page', '1')
  clearParams.set('limit', String(limit))

  const grupoOptions = [
    { value: '', label: 'Todos los grupos' },
    ...grupos.map((item) => ({ value: item.id, label: item.nombre })),
  ]

  const activoOptions = [
    { value: '', label: 'Todos' },
    { value: 'si', label: 'Activos' },
    { value: 'no', label: 'Inactivos' },
  ]

  return (
    <form className={styles.form} method="get" action="/panel/socios">
      <input type="hidden" name="page" value="1" />
      <input type="hidden" name="limit" value={String(limit)} />
      <label className={styles.label} htmlFor={inputId}>
        Buscar socios
      </label>
      <div className={styles.row}>
        <div className={styles.field}>
          <SearchInput id={inputId} name="q" defaultValue={q} ariaDescribedBy={hintId} />
        </div>
        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="socios-grupo">
            Grupo
          </label>
          <Select id="socios-grupo" name="grupo" options={grupoOptions} defaultValue={grupo} />
        </div>
        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="socios-activo">
            Estado
          </label>
          <Select id="socios-activo" name="activo" options={activoOptions} defaultValue={activo} />
        </div>
        <p id={hintId} className={styles.hint}>
          Número de socio legado. Filtros por grupo y activo.
        </p>
        <div className={styles.actions}>
          <ToolbarButton type="submit">Buscar</ToolbarButton>
          {canClear ? (
            <Link className={styles.clear} href={`/panel/socios?${clearParams.toString()}`}>
              Limpiar
            </Link>
          ) : (
            <button className={styles.clear} type="button" disabled aria-disabled="true">
              Limpiar
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
