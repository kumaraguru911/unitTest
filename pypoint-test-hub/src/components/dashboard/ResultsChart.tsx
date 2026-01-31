import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { TestStats } from '@/types/test';

interface ResultsChartProps {
  stats: TestStats;
}

const CHART_COLORS = {
  passed: 'hsl(142 76% 36%)',
  failed: 'hsl(0 72% 51%)',
  total: 'hsl(199 89% 48%)',
};

export function ResultsChart({ stats }: ResultsChartProps) {
  const data = [
    { name: 'Passed', value: stats.passed, fill: CHART_COLORS.passed },
    { name: 'Failed', value: stats.failed + stats.errors, fill: CHART_COLORS.failed },
    { name: 'Total', value: stats.total, fill: CHART_COLORS.total },
  ].filter((d) => d.value > 0);

  if (data.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card/50 p-4"
    >
      <h3 className="text-sm font-medium text-muted-foreground mb-3">Results Distribution</h3>
      <div className="h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={60}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
