import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, EmptyState } from '@/shared/components';
import type { ChartDatum } from '../model/selectors';

interface BarChartCardProps {
  title: string;
  data: ChartDatum[];
  unit: string;
  emptyText: string;
  layout?: 'horizontal' | 'vertical';
}

/**
 * Reusable single-series bar chart. One series = one colour, no legend;
 * the hover tooltip and the visible axis labels carry the values.
 * Colours come from CSS variables, so light/dark themes need no code.
 */
export function BarChartCard({ title, data, unit, emptyText, layout = 'vertical' }: BarChartCardProps) {
  const hasData = data.some((d) => d.value > 0);
  const horizontalBars = layout === 'vertical';
  const height = horizontalBars ? Math.max(160, data.length * 34 + 40) : 240;

  return (
    <Card title={title} className="chart-card">
      {!hasData ? (
        <EmptyState title={emptyText} />
      ) : (
        <div style={{ width: '100%', height }} role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d.value} ${unit}`).join(', ')}`}>
          <ResponsiveContainer>
            <BarChart data={data} layout={layout} margin={{ top: 4, right: 24, bottom: 4, left: 4 }} barCategoryGap={horizontalBars ? 6 : '25%'}>
              <CartesianGrid stroke="var(--chart-grid)" horizontal={!horizontalBars} vertical={horizontalBars} />
              {horizontalBars ? (
                <>
                  <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="label" width={104} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                </>
              ) : (
                <>
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={{ stroke: 'var(--chart-axis)' }} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
                </>
              )}
              <Tooltip
                cursor={{ fill: 'var(--chart-hover)' }}
                formatter={(v) => [`${v} ${unit}`, '']}
                separator=""
                contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
                labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Bar dataKey="value" fill="var(--series-1)" radius={horizontalBars ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
