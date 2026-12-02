'use client'

// Combobox APG (lista con autocomplete) para elegir temas activos.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import styles from './temas-combobox.module.css'

type TemaOption = { id: string; nombre: string }

type TemasComboboxProps = {
  options: TemaOption[]
  excludeIds: string[]
  onSelect: (id: string) => void
}

const DEBOUNCE_MS = 400

export function TemasCombobox({ options, excludeIds, onSelect }: TemasComboboxProps) {
  const inputId = useId()
  const listboxId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [deferredQuery, setDeferredQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const exclude = useMemo(() => new Set(excludeIds), [excludeIds])

  useEffect(() => {
    const timer = window.setTimeout(() => setDeferredQuery(query), DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLocaleLowerCase()
    return options.filter((option) => {
      if (exclude.has(option.id)) return false
      if (!needle) return true
      return option.nombre.toLocaleLowerCase().includes(needle)
    })
  }, [deferredQuery, exclude, options])

  useEffect(() => {
    setActiveIndex(0)
  }, [deferredQuery, excludeIds])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const node = wrapRef.current
      if (!node) return
      if (event.target instanceof Node && node.contains(event.target)) return
      setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  const active = filtered[activeIndex]
  const activeId = active ? `${listboxId}-${active.id}` : undefined

  const choose = (id: string) => {
    onSelect(id)
    setQuery('')
    setDeferredQuery('')
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        setActiveIndex(0)
        return
      }
      setActiveIndex((curr) => Math.min(curr + 1, Math.max(filtered.length - 1, 0)))
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        setActiveIndex(Math.max(filtered.length - 1, 0))
        return
      }
      setActiveIndex((curr) => Math.max(curr - 1, 0))
      return
    }

    if (event.key === 'Home') {
      if (!open) return
      event.preventDefault()
      setActiveIndex(0)
      return
    }

    if (event.key === 'End') {
      if (!open) return
      event.preventDefault()
      setActiveIndex(Math.max(filtered.length - 1, 0))
      return
    }

    if (event.key === 'Enter' && open && active) {
      event.preventDefault()
      choose(active.id)
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <label className={styles.label} htmlFor={inputId}>
        Agregar tema
      </label>
      <input
        id={inputId}
        className={styles.input}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open ? activeId : undefined}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {open ? (
        <ul className={styles.listbox} id={listboxId} role="listbox" aria-label="Temas">
          {filtered.length === 0 ? (
            <li className={styles.empty} role="presentation">
              Sin coincidencias
            </li>
          ) : (
            filtered.map((option, index) => (
              <li
                key={option.id}
                id={`${listboxId}-${option.id}`}
                className={index === activeIndex ? styles.optionActive : styles.option}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option.id)}
              >
                {option.nombre}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
