import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Series } from '../utils/metrics'

/**
 * One line, because one question is being asked: is this going up.
 *
 * The y axis does not start at zero. A working lift never approaches it, and anchoring there
 * would flatten every real change into a line near the top of the box.
 */
export function ExerciseTrendChart({
  series,
  formatValue,
  formatDate,
}: {
  series: Series
  formatValue: (value: number) => string
  formatDate: (iso: string) => string
}) {
  const data = series.map((point) => ({
    date: formatDate(point.performedAt),
    value: point.value,
  }))

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            // The ends are what a reader checks; the middle labels would only collide.
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatValue}
            width={48}
          />
          <Tooltip
            formatter={(value) => formatValue(Number(value))}
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '0.75rem',
              fontSize: '0.75rem',
            }}
            labelStyle={{ color: 'var(--muted-foreground)' }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--primary)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--primary)' }}
            activeDot={{ r: 5 }}
            // A gap is a session that did not measure this way, and joining across it would
            // draw a trend through nothing.
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
