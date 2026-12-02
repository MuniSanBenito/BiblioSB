'use client'

// Chips de temas elegidos; cada uno se puede sacar del filtro.
import styles from './tema-chip-list.module.css'

type TemaChip = { id: string; nombre: string }

type TemaChipListProps = {
  chips: TemaChip[]
  onRemove: (id: string) => void
}

export function TemaChipList({ chips, onRemove }: TemaChipListProps) {
  if (chips.length === 0) {
    return <p className={styles.empty}>Ningún tema seleccionado</p>
  }

  return (
    <ul className={styles.list}>
      {chips.map((chip) => (
        <li key={chip.id} className={styles.item}>
          <button
            className={styles.chip}
            type="button"
            aria-label={`Quitar ${chip.nombre}`}
            onClick={() => onRemove(chip.id)}
          >
            {chip.nombre}
            <span aria-hidden="true"> ×</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
