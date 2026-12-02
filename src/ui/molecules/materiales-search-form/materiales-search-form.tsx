// Form GET propio del listado de materiales (no usa el de ciudadanos).
import { SearchInput } from '@/ui/atoms/search-input/search-input'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { MaterialesTemasFilter } from '@/ui/molecules/materiales-temas-filter/materiales-temas-filter'
import Link from 'next/link'
import styles from './materiales-search-form.module.css'

type TemaOption = { id: string; nombre: string }

type MaterialesSearchFormProps = {
  q: string
  limit: number
  temaOptions: TemaOption[]
  selectedTemaIds: string[]
  temasModo: 'algunos' | 'todos'
}

export function MaterialesSearchForm({
  q,
  limit,
  temaOptions,
  selectedTemaIds,
  temasModo,
}: MaterialesSearchFormProps) {
  const hintId = 'materiales-search-hint'
  const inputId = 'materiales-q'
  const canClear = Boolean(q || selectedTemaIds.length > 0 || temasModo !== 'algunos')

  const clearParams = new URLSearchParams()
  clearParams.set('page', '1')
  clearParams.set('limit', String(limit))

  return (
    <search>
      <form className={styles.form} method="get" action="/panel/materiales">
        <input type="hidden" name="page" value="1" />
        <input type="hidden" name="limit" value={String(limit)} />
        <label className={styles.label} htmlFor={inputId}>
          Buscar materiales
        </label>
        <div className={styles.row}>
          <div className={styles.field}>
            <SearchInput id={inputId} name="q" defaultValue={q} ariaDescribedBy={hintId} />
          </div>
          <p id={hintId} className={styles.hint}>
            Título, autor, signatura o número de registro.
          </p>
          <div className={styles.actions}>
            <ToolbarButton type="submit">Buscar</ToolbarButton>
            {canClear ? (
              <Link className={styles.clear} href={`/panel/materiales?${clearParams.toString()}`}>
                Limpiar
              </Link>
            ) : (
              <button className={styles.clear} type="button" disabled aria-disabled="true">
                Limpiar
              </button>
            )}
          </div>
        </div>
        <MaterialesTemasFilter
          key={`${selectedTemaIds.join(',')}|${temasModo}`}
          options={temaOptions}
          selectedIds={selectedTemaIds}
          temasModo={temasModo}
        />
      </form>
    </search>
  )
}
