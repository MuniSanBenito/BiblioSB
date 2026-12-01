// GET del listado de préstamos: nº y filtro de estado.
import { SearchInput } from '@/ui/atoms/search-input/search-input'
import { Select } from '@/ui/atoms/select/select'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import fieldStyles from '@/ui/molecules/select-field/select-field.module.css'
import styles from '@/ui/molecules/socios-search-form/socios-search-form.module.css'
import Link from 'next/link'

type PrestamosSearchFormProps = {
  q: string
  limit: number
  estado: string
}

export function PrestamosSearchForm({ q, limit, estado }: PrestamosSearchFormProps) {
  const hintId = 'prestamos-search-hint'
  const inputId = 'prestamos-q'
  const canClear = Boolean(q || estado)

  const clearParams = new URLSearchParams()
  clearParams.set('page', '1')
  clearParams.set('limit', String(limit))

  const estadoOptions = [
    { value: '', label: 'Todos' },
    { value: 'abierto', label: 'Abiertos' },
    { value: 'vencido', label: 'Vencidos' },
    { value: 'devuelto', label: 'Devueltos' },
    { value: 'anulado', label: 'Anulados' },
  ]

  return (
    <form className={styles.form} method="get" action="/panel/prestamos">
      <input type="hidden" name="page" value="1" />
      <input type="hidden" name="limit" value={String(limit)} />
      <label className={styles.label} htmlFor={inputId}>
        Buscar préstamos
      </label>
      <div className={styles.row}>
        <div className={styles.field}>
          <SearchInput id={inputId} name="q" defaultValue={q} ariaDescribedBy={hintId} />
        </div>
        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="prestamos-estado">
            Estado
          </label>
          <Select
            id="prestamos-estado"
            name="estado"
            options={estadoOptions}
            defaultValue={estado}
          />
        </div>
        <p id={hintId} className={styles.hint}>
          Número de registro o número de socio legado.
        </p>
        <div className={styles.actions}>
          <ToolbarButton type="submit">Buscar</ToolbarButton>
          {canClear ? (
            <Link className={styles.clear} href={`/panel/prestamos?${clearParams.toString()}`}>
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
