'use client'

// Donut de préstamos abiertos. La tabla oculta es la alternativa accesible.
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import styles from './inicio-estado-chart.module.css'

type InicioEstadoChartProps = {
  enPlazo: number
  atrasos: number
}

export function InicioEstadoChart({ enPlazo, atrasos }: InicioEstadoChartProps) {
  const data = [
    { name: 'En plazo', value: enPlazo, fill: '#076633' },
    { name: 'Atrasados', value: atrasos, fill: '#b3261e' },
  ].filter((slice) => slice.value > 0)

  return (
    <figure className={styles.figure}>
      <figcaption className="visually-hidden">Préstamos abiertos: en plazo y atrasados</figcaption>
      {data.length === 0 ? (
        <p className={styles.empty}>No hay préstamos abiertos.</p>
      ) : (
        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height={256}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="55%"
                outerRadius="80%"
                isAnimationActive={false}
              >
                {data.map((slice) => (
                  <Cell key={slice.name} fill={slice.fill} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="visually-hidden">
        <table>
          <caption>Préstamos abiertos</caption>
          <thead>
            <tr>
              <th scope="col">Estado</th>
              <th scope="col">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">En plazo</th>
              <td>{enPlazo}</td>
            </tr>
            <tr>
              <th scope="row">Atrasados</th>
              <td>{atrasos}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </figure>
  )
}
