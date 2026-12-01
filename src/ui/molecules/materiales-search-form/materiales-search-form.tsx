// Form GET propio del listado de materiales (no usa el de ciudadanos).
import { SearchInput } from '@/ui/atoms/search-input/search-input'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import Link from 'next/link'
import styles from './materiales-search-form.module.css'

type MaterialesSearchFormProps = {
  q: string
  limit: number
}

export function MaterialesSearchForm({ q, limit }: MaterialesSearchFormProps) {
  const hintId = 'materiales-search-hint'
  const inputId = 'materiales-q'
  const canClear = Boolean(q)

  const clearParams = new URLSearchParams()
  clearParams.set('page', '1')
  clearParams.set('limit', String(limit))

  return (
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
    </form>
  )
}
