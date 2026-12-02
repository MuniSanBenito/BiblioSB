'use client'

// Barras de préstamos y devoluciones. Tabla oculta para lectores de pantalla.
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import styles from './inicio-movimiento-chart.module.css'

export type MovimientoDia = {
  fecha: string
  label: string
  prestamos: number
  devoluciones: number
}

type InicioMovimientoChartProps = {
  caption: string
  data: MovimientoDia[]
  tickInterval?: number
}

export function InicioMovimientoChart({
  caption,
  data,
  tickInterval = 0,
}: InicioMovimientoChartProps) {
  return (
    <figure className={styles.figure}>
      <figcaption className="visually-hidden">{caption}</figcaption>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={256}>
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#d9d9d9" />
            <XAxis dataKey="label" interval={tickInterval} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} width={32} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="prestamos" name="Préstamos" fill="#076633" isAnimationActive={false} />
            <Bar
              dataKey="devoluciones"
              name="Devoluciones"
              fill="#b6c544"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="visually-hidden">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Préstamos</th>
              <th scope="col">Devoluciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((day) => (
              <tr key={day.fecha}>
                <th scope="row">{day.fecha}</th>
                <td>{day.prestamos}</td>
                <td>{day.devoluciones}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
