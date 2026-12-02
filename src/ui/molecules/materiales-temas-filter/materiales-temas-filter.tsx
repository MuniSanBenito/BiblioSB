'use client'

// Filtro de temas del listado: combo, chips y modo; GET al cambiar.
import { TemaChipList } from '@/ui/molecules/tema-chip-list/tema-chip-list'
import { TemasCombobox } from '@/ui/molecules/temas-combobox/temas-combobox'
import { TemasModoRadios } from '@/ui/molecules/temas-modo-radios/temas-modo-radios'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import styles from './materiales-temas-filter.module.css'

type TemaOption = { id: string; nombre: string }

type MaterialesTemasFilterProps = {
  options: TemaOption[]
  selectedIds: string[]
  temasModo: 'algunos' | 'todos'
}

export function MaterialesTemasFilter({
  options,
  selectedIds,
  temasModo,
}: MaterialesTemasFilterProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [ids, setIds] = useState(selectedIds)
  const byId = new Map(options.map((option) => [option.id, option.nombre]))
  const chips = ids.flatMap((id) => {
    const nombre = byId.get(id)
    return nombre ? [{ id, nombre }] : []
  })

  const submit = () => {
    const form = rootRef.current?.closest('form')
    form?.requestSubmit()
  }

  const addId = (id: string) => {
    if (ids.includes(id)) return
    flushSync(() => setIds((curr) => [...curr, id]))
    submit()
  }

  const removeId = (id: string) => {
    flushSync(() => setIds((curr) => curr.filter((item) => item !== id)))
    submit()
  }

  return (
    <div className={styles.block} ref={rootRef}>
      {ids.map((id) => (
        <input key={id} type="hidden" name="tema" value={id} />
      ))}
      <TemasModoRadios value={temasModo} onChange={submit} />
      <div className={styles.combo}>
        <TemasCombobox options={options} excludeIds={ids} onSelect={addId} />
        <TemaChipList chips={chips} onRemove={removeId} />
      </div>
    </div>
  )
}
