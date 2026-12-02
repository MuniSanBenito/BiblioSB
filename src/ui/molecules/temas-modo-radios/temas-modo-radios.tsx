'use client'

// Algunos = OR, Todos = AND. El GET se dispara al cambiar.
import styles from './temas-modo-radios.module.css'

type TemasModo = 'algunos' | 'todos'

type TemasModoRadiosProps = {
  value: TemasModo
  onChange: () => void
}

export function TemasModoRadios({ value, onChange }: TemasModoRadiosProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Coincidencia de temas</legend>
      <label className={styles.option} htmlFor="temas-modo-algunos">
        <input
          className={styles.input}
          id="temas-modo-algunos"
          type="radio"
          name="temasModo"
          value="algunos"
          defaultChecked={value === 'algunos'}
          onChange={onChange}
        />
        Algunos
      </label>
      <label className={styles.option} htmlFor="temas-modo-todos">
        <input
          className={styles.input}
          id="temas-modo-todos"
          type="radio"
          name="temasModo"
          value="todos"
          defaultChecked={value === 'todos'}
          onChange={onChange}
        />
        Todos
      </label>
    </fieldset>
  )
}
