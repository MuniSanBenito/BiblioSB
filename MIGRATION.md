# Biblioteca YACO — decisiones de dominio y pendientes

Documento vivo. Resume lo acordado en conversación (nov 2026) y lo que **aún no** se cerró.
No reemplaza al manual en `docs/Manual-web-biblioteca.pdf`: ese PDF es referencia orientativa (Biblio 8.20 + datos locales), no especificación cerrada.

**Biblioteca:** Popular Municipal Santiago A. Tortul “YACO”, San Benito, Entre Ríos.  
**Legado:** Biblio 8.20 (escritorio). Extracción ~29/10/2026.  
**Stack destino:** Payload CMS (este repo) usado como **backend / BaaS** dentro del mismo proyecto. Las collections actuales son punto de partida: se pueden crear, cambiar o borrar.

---

## 1. Principios

- KISS: una pieza física = un material; un préstamo = un movimiento histórico.
- El mostrador del día a día manda sobre el manual genérico de Biblio.
- **Superficie de producto = solo `/panel`.** Nadie usa `/admin` de Payload. Payload aporta collections, hooks, auth y API; el dashboard se construye a mano.
- No se borra historial de circulación ni fichas con trayectoria: bajas lógicas.
- Datos personales “vivos” de personas viven en el padrón externo de **ciudadanos** (contribuyentes); la biblioteca no los edita en socio.
- Lista de espera: **fuera** del producto por ahora (ni campos, ni menciones en UI).

---

## 2. Decisiones acordadas (dominio)

### 2.1 Material = pieza física

- Cada documento en `materiales` es un ejemplar (no obra abstracta ni stock).
- `numero_registro`: único, autoasignado, **no reutilizable**, inmutable tras el alta.
- Sin jerarquía obra → ejemplares en v1. “Copiar ficha” = nueva pieza con mismos datos bibliográficos y registro nuevo.
- Al copiar: no se copian `dado_de_baja` ni `no_prestable`.
- Disponibilidad: **derivada** del préstamo abierto (no flag `prestado` en el material).
- `dado_de_baja` y `no_prestable`: checkboxes; impiden prestar.
- `enlace`: solo URL en texto (sin upload en v1).
- Editorial y colección editorial: **texto libre**.
- Temas: relación `hasMany` a `temas`.
- Idioma y soporte: relación simple a sus collections.
- Media (carátulas, fotos): **fuera de v1**.

#### Origen y validación

- Campo `origen`: `legado` | `nuevo` (igual idea que en socios).
- Alta **nueva** (`origen: nuevo`), obligatorios: signatura, título, **autor**, idioma, soporte, al menos un tema.
- Importados (`legado`): autor opcional; tema vacío/basura → `SIN CLASIFICAR` (ver §5).
- Altas nuevas: un solo campo `notas`. `notas2` solo existe para legado y queda oculto.
- Campos legados a migrar y **ocultar** (schema suelto, no JSON): `omr`, `notas2`.
- **No** migrar ni modelar lista de espera / `en_lista_espera`.

### 2.2 Catálogos auxiliares

Collections: `temas`, `idiomas`, `soportes`, `grupos`, `departamentos`.

- En todas: `delete: () => false` + flag `activo` (dejar de ofrecer sin romper fichas existentes).
- Temas / idiomas / soportes: nombre único + activo.
- Tema especial de migración: **SIN CLASIFICAR** (para celdas vacías o basura en legado).

### 2.3 Grupos (política de préstamo)

- **Un solo concepto** de clasificación de socio: `grupos` (desaparecen tipo A/P/D como eje).
- Socio → **una** relación a `grupos` (`hasMany: false`).
- En cada grupo: `nombre`, `maximo_prestamos`, `dias_prestamo`, `activo`.
- Semilla: **Vecino**, **Docente**, **Departamento** (no hay grupo Vecina separado: VECINO y VECINA del legado → Vecino).
- Topes iniciales orientativos (30 días en todos): Vecino 8, Docente 9, Departamento 10.
- Global `configuracion-prestamos` (tipo_a / tipo_p / tipo_d): **eliminar**; la política vive en el grupo.

### 2.4 Socios y vínculo (ciudadano | departamento)

Discriminante (no relation polimórfica de Payload: el ciudadano es **otra instancia**):

| `vinculo`      | Campo obligatorio                           |
| -------------- | ------------------------------------------- |
| `ciudadano`    | `ciudadano_id` (texto → ID externo)         |
| `departamento` | relación a collection local `departamentos` |

Reglas:

- Alta **nueva de persona**: solo eligiendo un ciudadano (vínculo ciudadano obligatorio al crear).
- Alta de área: vínculo `departamento`.
- Socio legado persona **sin** `ciudadano_id`: UI “Sin vincular”; **bloquear préstamos nuevos** hasta vincular.
- Los préstamos **ya abiertos importados** del legado se conservan aunque el socio no esté vinculado (el bloqueo no reescribe historial).
- Un ciudadano ↔ **un** socio (unique en `ciudadano_id`).
- Un departamento ↔ **un** socio (unique en `departamento`).
- Datos personales legados (nombre, apellido, DNI/número interno, etc.): se **guardan** en socio para no perderlos; **ocultos** en el front; no se editan como fuente de verdad.
- Editable en socio (biblioteca): grupo, notas, activo, origen, numero_socio_legado, vínculo, etc. — **no** los datos que vienen del ciudadano.
- Datos vivos de persona: siempre desde ciudadano. Datos vivos de área: desde `departamentos`.
- `ultimo_prestamo`: **no** se guarda; se deriva del último préstamo del socio.
- Baja de socio: `activo: false` (sin delete).
- Departamento presta con las mismas reglas de tope/días que una persona, según **su grupo**.
- Vincular socios legado ↔ ciudadanos: **TODO post-migración** (no bloquea el import inicial).

#### `departamentos` (mínimo)

- `nombre`, `notas` (opcional), `activo`; sin delete.

### 2.5 Préstamos

- Movimiento histórico; `delete: () => false`.
- Relación a `material` y `socio` (sin snapshot de nombre/tipo; relación **viva**).
- Estados: `prestado` | `devuelto` | `anulado`.
- Atraso: no es estado → `prestado` y `hoy > fecha_vencimiento` (zona `America/Argentina/Cordoba`).
- Un material no puede tener dos préstamos `prestado` a la vez (clave/índice de ocupación).
- Tope de abiertos y días: se leen del **grupo** del socio.
- Renovaciones: **ilimitadas** en v1; misma fila; incrementa contador `renovaciones`.
  - Si aún no venció: nuevo vencimiento = vencimiento actual + días del grupo.
  - Si ya venció: nuevo vencimiento = hoy + días del grupo.
- Anular: `estado: anulado` + `fecha_anulacion`; **sin** `fecha_devolucion`; libera el material.
- Préstamo cerrado (`devuelto` / `anulado`): solo se pueden editar **notas**; fechas, socio, material y estado inmutables.
- No reabrir un cerrado: hay que crear un préstamo nuevo.
- No modelar en v1 el “borrado de historial por año”.

### 2.6 Roles (jerarquía de staff)

Corrección respecto a una confusión temprana: el manual mapea tres claves de Biblio a roles web. **No** se implementa Consulta. Los otros dos sí, con jerarquía clara (no “bibliotecaria” como cargo intermedio mal nombrado).

| Manual Biblio     | Rol web            | ¿V1?   |
| ----------------- | ------------------ | ------ |
| Bibliotecario     | **Administración** | Sí     |
| Ayudante          | **Mostrador**      | Sí     |
| Alumno / Consulta | (no aplica)        | **No** |

- Valores en código: `admin` | `mostrador`.
- Etiquetas UI: **Administración** | **Mostrador**.
- El código actual con `bibliotecaria` debe renombrarse a `mostrador` cuando se implemente.

#### Permisos v1

| Capacidad                                                  | Administración |              Mostrador              |
| ---------------------------------------------------------- | :------------: | :---------------------------------: |
| Buscar / fichas / historiales                              |       sí       |                 sí                  |
| Alta y edición de material y socio (formularios completos) |       sí       |                 sí                  |
| Prestar / renovar / devolver / anular                      |       sí       |                 sí                  |
| Listado **Préstamos** (filtros, incl. vencidos)            |       sí       |                 sí                  |
| Vincular socio ↔ ciudadano                                 |       sí       |                 sí                  |
| Ciudadanos (padrón externo, panel existente)               |       sí       |                 sí                  |
| ABM grupos / temas / idiomas / soportes / departamentos    |       sí       | **no** (solo elegir en formularios) |
| Usuarios del panel (altas, roles, claves)                  |       sí       |               **no**                |

Access de Payload (`access` por collection) **espeja esta matriz**: Mostrador crea/edita materiales, socios y préstamos y **lee** catálogos; Administración además crea/edita catálogos y users. Detalle de pantallas: §6.

### 2.7 Fuera de alcance por ahora (acordado o heredado del manual)

- Rol / PC de **consulta pública** (equivalente Alumno del manual).
- Lista de espera (ni modelo ni UI).
- Importación MARC (`MARC.csv` / `MARC2.csv` no se cargan en v1).
- Lector de código de barras / pistola USB (descartado; no forma parte del diseño).
- Etiquetas de lomo / carnets / foto.
- Uploads de media en fichas.
- Borrado masivo de historial por año.
- Jerarquía obra/ejemplar.
- Uso de `/admin` de Payload como UI de producto.
- Nombre de biblioteca configurable (texto de UI **fijo**, no va a cambiar).

---

## 3. Impacto respecto al código actual (referencia)

Estado del repo al documentar; no es checklist de implementación hecha.

| Área              | Hoy                                                        | Acuerdo                                                                                               |
| ----------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| UI de producto    | Panel parcial + Payload admin disponible                   | **Solo `/panel`**; Payload como BaaS                                                                  |
| Política préstamo | Global `configuracion-prestamos` + `tipo` A/P/D en socio   | Política en `grupos`; sacar Global y `tipo`                                                           |
| Grupo socio       | select fijo (VECINO/VECINA/…)                              | collection `grupos`; semilla Vecino/Docente/Departamento                                              |
| Socio ↔ persona   | `ciudadano_id` opcional; datos personales “vivos” en socio | Discriminante + datos vivos fuera; legado oculto; préstamo **nuevo** bloqueado si persona sin vínculo |
| Departamentos     | lógica en hooks tipo D                                     | collection `departamentos` + `vinculo`                                                                |
| Material          | sin `origen`; autor opcional siempre; `en_lista_espera`    | `origen`; autor según origen; sacar lista de espera                                                   |
| Préstamo          | sin `fecha_anulacion`; política vía Global                 | `fecha_anulacion`; política vía grupo del socio                                                       |
| Roles             | `admin` / `bibliotecaria`                                  | `admin` / `mostrador` (+ matriz §2.6)                                                                 |

---

## 4. Alcance v1 — CERRADO

**Premisa:** el día 1 el personal deja Biblio y opera solo en `/panel`, con datos migrados. Payload no se usa como panel de carga.

### 4.1 Qué entra el día 1

| Área           | En v1                                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Auth           | Login / logout en panel                                                                                                            |
| Materiales     | Buscar, ficha, **formulario completo** de alta/edición, baja lógica, no prestable, copiar ficha                                    |
| Socios         | Buscar, ficha, historial, **formulario completo** de alta (ciudadano o departamento), vincular legado                              |
| Circulación    | Prestar, renovar, devolver, anular **desde fichas** (material y socio)                                                             |
| Préstamos      | Un listado `/panel/prestamos` con búsqueda y filtros (abierto, vencido, cerrado, etc.). El atraso no es pantalla ni entidad aparte |
| Historiales    | En ficha de material y de socio                                                                                                    |
| Ciudadanos     | Flujo de padrón ya existente (base del vínculo)                                                                                    |
| Catálogos      | ABM en panel de grupos, temas, idiomas, soportes, departamentos (**solo rol Administración**)                                      |
| Usuarios staff | ABM en panel (**solo Administración**)                                                                                             |
| Home           | Cuatro números: en sala, prestados, atrasos, socios activos (sin gráficos)                                                         |
| Migración      | Carga según §5; ocupación según préstamos abiertos importados                                                                      |

### 4.2 Qué no entra en v1 (informes y resto)

- Informes del manual más allá del listado de préstamos (con filtros) + historiales en fichas + los 4 números del home → post-v1.
- Lista de espera, MARC, carnets, media, consulta pública, app mobile nativa, pistola de barras.
- Auto-vinculación masiva socio ↔ ciudadano (TODO post-migración; el panel permite vincular **de a uno** en la ficha).

### 4.3 Criterio “listo para usar en biblioteca”

- Schema alineado a este documento.
- Migración ejecutada según §5 (DB limpia, una vez) con log de omisiones.
- Flujos de §4.1 usables en `/panel` sin entrar a `/admin`.
- Roles `admin` / `mostrador` con la matriz de §2.6.

---

## 5. Migración CSV — CERRADO

### 5.1 Fuentes en `docs/`

| Archivo                 | ¿Importar en v1? | Rol                                  |
| ----------------------- | :--------------: | ------------------------------------ |
| `Libros.csv`            |      **Sí**      | Materiales                           |
| `Usuarios.csv`          |      **Sí**      | Socios                               |
| `Prestamos.csv`         |      **Sí**      | Préstamos                            |
| `socios-candidatos.csv` |      **No**      | Matching ciudadano; **TODO después** |
| `Temp_Prestados.csv`    |      **No**      | Vacío / auxiliar                     |
| `MARC.csv`, `MARC2.csv` |      **No**      | Fuera de v1                          |

Fuente canónica: esos tres CSV en `docs/`. El manual citaba ~12.453 / 675 / 3.275 (~400 abiertos); los archivos reales pueden diferir en conteo — el import usa las filas del CSV, no el número del PDF.

### 5.2 Cómo se corre

- **Una sola vez** sobre **base limpia** (sin script idempotente / re-corrida).
- No se importa `ListaEspera` ni se crea campo equivalente.

### 5.3 Orden de carga

1. Semillas / catálogos: idiomas, soportes, temas (valores distintos de `Libros` + **SIN CLASIFICAR**), grupos (Vecino, Docente, Departamento).
2. `materiales` ← `Libros.csv` (`origen: legado`).
3. `socios` (+ `departamentos` si hay Cliente D) ← `Usuarios.csv`.
4. `prestamos` ← `Prestamos.csv`.

### 5.4 Materiales ← `Libros.csv`

- Rechazar fila **solo** si falta `Num_Rex` o `Titulo` → log.
- Resto sucio se acepta: autor vacío, ISBN basura/duplicado (texto, sin unique), fechas vacías, signatura rara, etc.
- `Baixa` → `dado_de_baja`; `No_Prestar` → `no_prestable`.
- `OMR` / `Notas2` → campos ocultos; `ListaEspera` → ignorar.
- **Temas:** partir la celda en N; crear temas faltantes; vacío o basura → relación a **SIN CLASIFICAR**.
- Idioma / soporte: crear faltantes desde el CSV.
- Flag `Prestado` del CSV: **no** define ocupación final (ver §5.6).

### 5.5 Socios ← `Usuarios.csv`

- Columna `DNI` del legado = identificador interno (`00000001`…), **no** documento real → `numero_socio_legado` (normalizar quitando ceros a la izquierda según reglas del schema).
- Datos `Apelidos` / `Nome` / etc. → campos legados ocultos; `origen: legado`.
- Sin `ciudadano_id` en el import inicial.
- Mapeo a `grupos`:
  - `Curso` VECINO o VECINA → grupo **Vecino**
  - `Cliente` P → grupo **Docente**
  - `Cliente` D → grupo **Departamento** + crear `departamentos` (nombre desde la denominación del socio) + `vinculo: departamento`
  - Personas A (u otras no D): `vinculo` pendiente / sin ciudadano hasta la tanda de vinculación
- `UltimoPrestamo` del CSV: **no** persistir (se deriva).

### 5.6 Préstamos ← `Prestamos.csv`

- Unión: `Num_Rex` → material; “DNI” legado → socio por `numero_socio_legado`.
- `Devolto = 0` → `estado: prestado`; `Devolto = 1` → `estado: devuelto` con **`fecha_devolucion` vacía**.
- Fechas: `Data_Inic` → `fecha_prestamo`; `Data_Fin` → `fecha_vencimiento`.
- Si falta material o socio (Num_Rex / DNI inexistente): **omitir fila + log** (no abortar la migración).
- **Fuente de verdad de ocupación:** filas abiertas de `Prestamos.csv`, no el flag `Prestado` de `Libros.csv`.
  - Libro `Prestado=1` sin fila abierta → queda en sala; log de inconsistencia.
  - Fila abierta con libro `Prestado=0` → el préstamo manda (más fácil cerrar después que inventar un préstamo).
- Tras importar, un material no debe quedar con dos abiertos; si el CSV lo trae, omitir/loguear el conflicto según implementación del script (preferir no inventar datos).

### 5.7 Post-migración (TODO explícito)

- [ ] Relacionar socios legado con ciudadanos (usar `socios-candidatos.csv` u otro flujo asistido).
- [ ] Revisar log de filas omitidas / inconsistencias `Prestado` vs abiertos.
- [ ] Cerrar manualmente préstamos abiertos que en la realidad ya no lo estén.

---

## 6. UX de panel — CERRADO

**Premisa:** dashboard manual en `/panel`; nav izquierda fija; nadie entra a `/admin`. Layout de notebook/escritorio; sin app mobile.

### 6.1 Menú

| Ítem                                                                      | Ruta (orientativa)                | Quién                   |
| ------------------------------------------------------------------------- | --------------------------------- | ----------------------- |
| Inicio                                                                    | `/panel`                          | ambos                   |
| Materiales                                                                | `/panel/materiales`               | ambos                   |
| Socios                                                                    | `/panel/socios`                   | ambos                   |
| Préstamos                                                                 | `/panel/prestamos`                | ambos                   |
| Ciudadanos                                                                | `/panel/ciudadanos`               | ambos                   |
| Configuración (grupos, temas, idiomas, soportes, departamentos, usuarios) | p. ej. `/panel/configuracion/...` | **solo Administración** |

No hay ítem “Atrasos” ni “Prestados” aparte: el atraso es un préstamo `prestado` con vencimiento pasado; se filtra en **Préstamos**.

Texto de marca en la nav: fijo (“San Benito” / “Biblioteca municipal” o el nombre oficial en copy); **no configurable**.

### 6.2 Inicio

Cuatro números, sin gráficos:

1. Materiales en sala (no baja, sin préstamo abierto).
2. Prestados (préstamos `prestado`).
3. Atrasos (subset: `prestado` y vencidos).
4. Socios activos.

### 6.3 Materiales y socios

- Listado con búsqueda/filtros + ficha `/panel/materiales/[id]` y `/panel/socios/[id]`.
- Alta/edición: **formulario completo** en el panel.

**Ficha material (acciones según estado):** Prestar, Renovar, Devolver, Anular, Editar, Copiar ficha, Baja lógica, No prestable.

**Ficha socio:** datos vivos (ciudadano o departamento), grupo, notas, activo, historial; Prestar (elige material); sobre abiertos: renovar/devolver; vincular ciudadano **de a uno**.

El listado **Préstamos** es consulta (filtros/búsqueda). Las mutaciones de circulación no viven ahí: se hacen en las fichas. Una fila puede enlazar a la ficha del material (y mostrar el socio).

### 6.4 Campos que nadie ve en el panel

Ni Administración ni Mostrador:

- `omr`, `notas2`
- Datos personales **legados** en socio (apellido, nombre, documento copiado, etc.)

Siguen en DB solo para no perder el dump. Persona vinculada: se muestra el ciudadano. Área: se muestra el departamento.

**Derivado (socio sin vincular):** en listado/ficha se identifica con `numero_socio_legado` + estado “Sin vincular”. No se usan nombre/apellido legado en UI. La búsqueda de no vinculados en v1 es por número de socio legado (y filtros de grupo/activo), no por nombre.

### 6.5 Access Payload

Igual que §2.6 (espejo API / panel). Confirmado: no hay PC de sala con rol consulta.

---

## 7. Huecos / inconsistencias revisadas

Cerrado o alineado al bajar UX:

- “Atrasos” y “Prestados” como pantallas distintas vs un listado de préstamos → **un listado**.
- Préstamo rápido / pistola → **fuera**.
- Nombre de biblioteca en Global vs copy fijo → **copy fijo**.
- Access API vs matriz de panel → **la misma**.

Queda explícito (no se inventó en la charla; conviene no olvidarlo al implementar):

- [ ] **Sync del ciudadano:** al mostrar ficha de socio, ¿fetch al padrón en cada vista o hay caché? Hoy el panel de ciudadanos ya pega a la API externa.
- [ ] **Mostrador vs edición de ciudadanos:** la matriz da CRUD de socio/material/préstamo; el padrón ya se edita en `/panel/ciudadanos`. Se asume que **ambos roles** siguen usando ese flujo (hace falta para vincular y para datos vivos). Si hay que restringir edición de contribuyentes, no está dicho.
- [ ] **Varios préstamos abiertos del mismo socio** en ficha: renovar/devolver van por cada fila abierta (implícito).
- [ ] Prioridad temporal de la segunda etapa (§2.7).

El progreso de implementación vive en §10 (no marcar “todo el schema/panel” aquí).

---

## 8. Orden sugerido de siguientes pasos

1. ~~Dominio~~ — cerrado (§2).
2. ~~Alcance v1~~ — cerrado (§4).
3. ~~Migración CSV~~ — cerrado (§5).
4. ~~UX de panel~~ — cerrado (§6).
5. **Implementar** según checklist §10: schema (casi listo) → panel → script de import (§5) en DB limpia.

---

## 9. Historial breve de esta charla

- Se partió del manual + collections existentes como borrador mutable.
- Se unificó tipo+grupo en `grupos` con política embebida (1 grupo por socio).
- VECINO y VECINA del legado → un solo grupo **Vecino**.
- Socio puede no ser ciudadano: discriminante ciudadano | departamento.
- Datos personales vivos fuera del socio; legado oculto; préstamo **nuevo** bloqueado sin vínculo persona; historial abierto importado se conserva.
- Se eliminó lista de espera del diseño actual.
- Se eliminó el Global de topes A/P/D.
- Premisa de producto: **solo `/panel`**; Payload como BaaS (nadie entra a `/admin`).
- Alcance v1: formularios completos, ABM de catálogos, circulación desde fichas, listado único de préstamos, home con 4 números.
- Roles: **Administración** (`admin`) y **Mostrador** (`mostrador`); no Consulta. Access API = matriz del panel.
- Migración: `Libros` / `Usuarios` / `Prestamos` en `docs/`; una vez en DB limpia; manda la fila de préstamo; cerrados sin fecha de devolución; temas → SIN CLASIFICAR si vacío/basura; huérfanos omitidos + log; candidatos a ciudadano después.
- UX: nav dashboard; sin pistola; campos legado invisibles para todos; socio no vinculado se identifica por `numero_socio_legado`.
- Implementación en curso: ver §10.

---

## 10. Checklist de implementación (progreso)

Actualizar al cerrar cada paso chico. Fuente de verdad de _qué_ hacer: §§2–6. Esta sección solo marca _dónde estamos_.

**Cómo usar en un chat nuevo:** leé este §10 + la sección del doc del paso; un solo ítem por prompt; no reabrir dominio.

### 10.1 Schema / access / seeds

- [x] Collection `grupos`
- [x] Collection `departamentos`
- [x] Seed `temas` → **SIN CLASIFICAR** (`onInit`)
- [x] Roles `admin` | `mostrador` (labels Administración / Mostrador)
- [x] Socios: `vinculo` + `departamento`
- [x] Socios: `grupo` → relationship a `grupos`
- [x] Socios: sacar `tipo` A/P/D
- [x] Prestamos: tope/días desde grupo del socio (sin Global)
- [x] Prestamos: `fecha_anulacion`
- [x] Prestamos: bloquear préstamo nuevo si persona sin `ciudadano_id`
- [x] Eliminar Global `configuracion-prestamos`
- [x] Materiales: `origen` + autor obligatorio si `nuevo`
- [x] Materiales: sacar `en_lista_espera`
- [x] Materiales: `omr` / `notas2` hidden
- [x] Socios: `dni` / `apellido` / `nombre` hidden (legado)
- [x] Access catálogos (solo admin escribe)
- [x] Access circulación materiales/socios/préstamos (staff)
- [x] Access `users` (admin escribe; read logueado)
- [x] Unique `ciudadano_id` y `departamento` en socios
- [x] Hook socios: reglas de `vinculo` (ciudadano / departamento / legado)
- [x] Seed grupos Vecino / Docente / Departamento (`onInit`)

### 10.2 Panel

- [x] Nav §6.1 (Config solo admin; placeholders de rutas)
- [x] Home: 4 números (§6.2)
- [x] Materiales: listado + búsqueda + paginación
- [x] Materiales: ficha `[id]` lectura + estado derivado
- [x] Materiales: link desde cada fila del listado a la ficha
- [x] Materiales: alta / edición (formulario completo)
- [x] Materiales: copiar ficha / baja / no prestable (acciones)
- [x] Socios: listado + búsqueda + paginación
- [x] Socios: ficha `[id]` (datos vivos, historial, sin campos legado)
- [x] Socios: alta / edición / vincular ciudadano de a uno
- [x] Préstamos: listado + filtros (abierto / vencido / cerrado, etc.)
- [x] Circulación desde fichas: prestar / renovar / devolver / anular
- [x] Configuración: ABM grupos, temas, idiomas, soportes, departamentos, usuarios (solo admin)
- [x] Ciudadanos: ya existe; no reescribir salvo vincular desde ficha de socio

### 10.3 Migración CSV (§5)

- [x] Script `Libros.csv` → materiales (`scripts/import-libros.ts`)
- [x] Corrida materiales (12453 creados, 0 omitidos)
- [x] Script `Usuarios.csv` → socios (`scripts/import-usuarios.ts`)
- [x] Corrida socios (675 creados, 0 omitidos)
- [x] Script `Prestamos.csv` → préstamos (`scripts/import-prestamos.ts`)
- [x] Corrida préstamos (3275 creados, 0 omitidos)
- [x] Log de omisiones e inconsistencias (`Prestado` vs abiertos: 0 / 0)
- [ ] Post: vincular socios ↔ ciudadanos (TODO; `socios-candidatos.csv` después)

### 10.4 Siguiente paso sugerido

**Post-migración:** vincular socios ↔ ciudadanos de a uno (ficha) o asistido con `socios-candidatos.csv`. No bloquea el día 1.
