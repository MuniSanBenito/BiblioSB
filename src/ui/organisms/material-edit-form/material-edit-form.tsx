'use client'

// Alta o edición de una pieza. Copia y flags de circulación en ficha existente.
import {
  copyMaterial,
  createMaterial,
  updateMaterial,
  type MaterialFormData,
} from '@/app/(frontend)/panel/materiales/actions'
import { Button } from '@/ui/atoms/button/button'
import { Checkbox } from '@/ui/atoms/checkbox/checkbox'
import { ToolbarButton } from '@/ui/atoms/toolbar-button/toolbar-button'
import { SelectField } from '@/ui/molecules/select-field/select-field'
import { TemaChipList } from '@/ui/molecules/tema-chip-list/tema-chip-list'
import { TemasCombobox } from '@/ui/molecules/temas-combobox/temas-combobox'
import { TextareaField } from '@/ui/molecules/textarea-field/textarea-field'
import { TextField } from '@/ui/molecules/text-field/text-field'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type SubmitEvent } from 'react'
import styles from './material-edit-form.module.css'

type CatalogOption = { id: string; nombre: string }

export type MaterialFormInitial = MaterialFormData & {
  numero_registro?: number | null
  origen?: 'legado' | 'nuevo'
}

type MaterialEditFormProps = {
  mode: 'create' | 'edit'
  id?: string
  initial: MaterialFormInitial
  temaOptions: CatalogOption[]
  idiomaOptions: CatalogOption[]
  soporteOptions: CatalogOption[]
}

function toInput(value: string | number | null | undefined) {
  if (value === null || value === undefined) return ''
  return String(value)
}

function toDateInput(value: string | null | undefined) {
  if (!value) return ''
  return value.slice(0, 10)
}

export function MaterialEditForm({
  mode,
  id,
  initial,
  temaOptions,
  idiomaOptions,
  soporteOptions,
}: MaterialEditFormProps) {
  const router = useRouter()
  const isEdit = mode === 'edit'
  const autorRequired = !isEdit || initial.origen === 'nuevo'

  const [signatura, setSignatura] = useState(toInput(initial.signatura))
  const [titulo, setTitulo] = useState(toInput(initial.titulo))
  const [autor, setAutor] = useState(toInput(initial.autor))
  const [autor2, setAutor2] = useState(toInput(initial.autor2))
  const [editorial, setEditorial] = useState(toInput(initial.editorial))
  const [isbn, setIsbn] = useState(toInput(initial.isbn))
  const [coleccion, setColeccion] = useState(toInput(initial.coleccion))
  const [edicion, setEdicion] = useState(toInput(initial.edicion))
  const [lugarImpresion, setLugarImpresion] = useState(toInput(initial.lugar_impresion))
  const [anioImpresion, setAnioImpresion] = useState(toInput(initial.anio_impresion))
  const [temas, setTemas] = useState<string[]>(initial.temas)
  const [idioma, setIdioma] = useState(toInput(initial.idioma))
  const [soporte, setSoporte] = useState(toInput(initial.soporte))
  const [enlace, setEnlace] = useState(toInput(initial.enlace))
  const [notas, setNotas] = useState(toInput(initial.notas))
  const [fechaAlta, setFechaAlta] = useState(toDateInput(initial.fecha_alta))
  const [dadoDeBaja, setDadoDeBaja] = useState(Boolean(initial.dado_de_baja))
  const [noPrestable, setNoPrestable] = useState(Boolean(initial.no_prestable))

  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const payloadFromState = (): MaterialFormData => ({
    signatura,
    titulo,
    autor,
    autor2,
    editorial,
    isbn,
    coleccion,
    edicion,
    lugar_impresion: lugarImpresion,
    anio_impresion: anioImpresion,
    temas,
    idioma,
    soporte,
    enlace,
    notas,
    fecha_alta: fechaAlta,
    dado_de_baja: dadoDeBaja,
    no_prestable: noPrestable,
  })

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    if (!form.reportValidity()) return
    if (temas.length === 0) {
      setToast({ kind: 'error', message: 'Elegí al menos un tema.' })
      return
    }

    setToast(null)
    const raw = payloadFromState()

    startTransition(async () => {
      const result = isEdit && id ? await updateMaterial(id, raw) : await createMaterial(raw)

      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }

      if (!isEdit) {
        router.push(`/panel/materiales/${result.id}`)
        return
      }

      setToast({ kind: 'ok', message: 'Cambios guardados.' })
      router.refresh()
    })
  }

  const handleCopy = () => {
    if (!id || pending) return
    setToast(null)

    startTransition(async () => {
      const result = await copyMaterial(id)
      if (!result.ok) {
        setToast({ kind: 'error', message: result.message })
        return
      }
      router.push(`/panel/materiales/${result.id}`)
    })
  }

  const addTema = (id: string) => {
    setTemas((curr) => (curr.includes(id) ? curr : [...curr, id]))
  }

  const removeTema = (id: string) => {
    setTemas((curr) => curr.filter((item) => item !== id))
  }

  const nombrePorTema = new Map(temaOptions.map((option) => [option.id, option.nombre]))
  const temaChips = temas.flatMap((id) => {
    const nombre = nombrePorTema.get(id)
    return nombre ? [{ id, nombre }] : []
  })

  const idiomaSelect = [
    { value: '', label: 'Elegí un idioma' },
    ...idiomaOptions.map((item) => ({ value: item.id, label: item.nombre })),
  ]
  const soporteSelect = [
    { value: '', label: 'Elegí un soporte' },
    ...soporteOptions.map((item) => ({ value: item.id, label: item.nombre })),
  ]

  return (
    <form
      className={styles.form}
      id="ficha-material"
      method="post"
      aria-labelledby="ficha-material-titulo"
      aria-busy={pending}
      onSubmit={handleSubmit}
    >
      {toast ? (
        <Toast kind={toast.kind} message={toast.message} onClose={() => setToast(null)} />
      ) : null}

      {isEdit ? (
        <p className={styles.meta}>
          Nº registro {toInput(initial.numero_registro) || '—'} · origen{' '}
          {initial.origen === 'legado' ? 'legado' : 'nuevo'}
        </p>
      ) : null}

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Datos bibliográficos</legend>
        <div className={styles.span3}>
          <TextField
            id="signatura"
            label="Signatura"
            name="signatura"
            type="text"
            autoComplete="off"
            value={signatura}
            onChange={setSignatura}
            required
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="fecha_alta"
            label="Fecha de alta"
            name="fecha_alta"
            type="date"
            autoComplete="off"
            value={fechaAlta}
            onChange={setFechaAlta}
          />
        </div>
        <div className={styles.span6}>
          <TextField
            id="titulo"
            label="Título"
            name="titulo"
            type="text"
            autoComplete="off"
            value={titulo}
            onChange={setTitulo}
            required
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="autor"
            label="Autor"
            name="autor"
            type="text"
            autoComplete="off"
            value={autor}
            onChange={setAutor}
            required={autorRequired}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="autor2"
            label="Autor 2"
            name="autor2"
            type="text"
            autoComplete="off"
            value={autor2}
            onChange={setAutor2}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="editorial"
            label="Editorial"
            name="editorial"
            type="text"
            autoComplete="off"
            value={editorial}
            onChange={setEditorial}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="isbn"
            label="ISBN"
            name="isbn"
            type="text"
            autoComplete="off"
            value={isbn}
            onChange={setIsbn}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="coleccion"
            label="Colección"
            name="coleccion"
            type="text"
            autoComplete="off"
            value={coleccion}
            onChange={setColeccion}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="edicion"
            label="Edición"
            name="edicion"
            type="text"
            autoComplete="off"
            value={edicion}
            onChange={setEdicion}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="lugar_impresion"
            label="Lugar de impresión"
            name="lugar_impresion"
            type="text"
            autoComplete="off"
            value={lugarImpresion}
            onChange={setLugarImpresion}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span3}>
          <TextField
            id="anio_impresion"
            label="Año de impresión"
            name="anio_impresion"
            type="text"
            autoComplete="off"
            value={anioImpresion}
            onChange={setAnioImpresion}
            inputMode="numeric"
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span6}>
          <TextField
            id="enlace"
            label="Enlace"
            name="enlace"
            type="text"
            autoComplete="off"
            value={enlace}
            onChange={setEnlace}
            enterKeyHint="next"
          />
        </div>
        <div className={styles.span6}>
          <TextareaField id="notas" label="Notas" name="notas" value={notas} onChange={setNotas} />
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Clasificación</legend>
        <div className={styles.span3}>
          <SelectField
            id="idioma"
            label="Idioma"
            name="idioma"
            options={idiomaSelect}
            value={idioma}
            onChange={setIdioma}
            required
          />
        </div>
        <div className={styles.span3}>
          <SelectField
            id="soporte"
            label="Soporte"
            name="soporte"
            options={soporteSelect}
            value={soporte}
            onChange={setSoporte}
            required
          />
        </div>
        {/* Temas: combo + chips, mismo patrón que el filtro del listado. */}
        <fieldset className={`${styles.span6} ${styles.temas}`}>
          <legend className={styles.temasLegend}>
            Temas <span aria-hidden="true">*</span>
          </legend>
          <TemasCombobox options={temaOptions} excludeIds={temas} onSelect={addTema} />
          <TemaChipList chips={temaChips} onRemove={removeTema} />
        </fieldset>
      </fieldset>

      {isEdit ? (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Circulación de la pieza</legend>
          <div className={styles.span6}>
            <Checkbox
              id="dado_de_baja"
              name="dado_de_baja"
              checked={dadoDeBaja}
              onChange={setDadoDeBaja}
            >
              Dado de baja
            </Checkbox>
          </div>
          <div className={styles.span6}>
            <Checkbox
              id="no_prestable"
              name="no_prestable"
              checked={noPrestable}
              onChange={setNoPrestable}
            >
              No prestable (solo consulta en sala)
            </Checkbox>
          </div>
        </fieldset>
      ) : null}

      <div className={styles.actions}>
        <Button disabled={pending}>{pending ? 'Guardando' : 'Guardar'}</Button>
        {isEdit ? (
          <ToolbarButton type="button" variant="secondary" disabled={pending} onClick={handleCopy}>
            Copiar ficha
          </ToolbarButton>
        ) : null}
      </div>
    </form>
  )
}
