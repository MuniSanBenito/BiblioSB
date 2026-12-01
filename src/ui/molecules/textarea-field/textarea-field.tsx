'use client'

// Área de texto nativa con etiqueta visible.
import styles from './textarea-field.module.css'

type TextareaFieldProps = {
  id: string
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  required?: boolean
}

export function TextareaField({ id, label, name, value, onChange, required }: TextareaFieldProps) {
  const labelText = required ? (
    <>
      {label} <span aria-hidden="true">*</span>
    </>
  ) : (
    label
  )

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {labelText}
      </label>
      <textarea
        className={styles.textarea}
        id={id}
        name={name}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
