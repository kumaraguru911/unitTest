import { motion } from 'framer-motion';
import { TestTube2, CheckCircle2, XCircle } from 'lucide-react';
import { TestStats } from '@/types/test';

interface StatsBarProps {
  stats: TestStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const cards = [
    {
      label: 'Total Tests',
      value: stats.total,
      icon: TestTube2,
      variant: 'default' as const,
    },
    {
      label: 'Passed',
      value: stats.passed,
      icon: CheckCircle2,
      variant: 'success' as const,
    },
    {
      label: 'Failed',
      value: stats.failed + stats.errors,
      icon: XCircle,
      variant: 'destructive' as const,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {cards.map((card, index) => (
        <StatCard key={card.label} {...card} index={index} />
      ))}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  icon: typeof TestTube2;
  variant: 'default' | 'success' | 'destructive';
  index: number;
}

function StatCard({ label, value, icon: Icon, variant, index }: StatCardProps) {
  const variantStyles = {
    default: {
      bg: 'bg-card',
      border: 'border-border',
      icon: 'text-primary bg-primary/10',
      value: 'text-foreground',
    },
    success: {
      bg: 'bg-success/5',
      border: 'border-success/20',
      icon: 'text-success bg-success/10',
      value: 'text-success',
    },
    destructive: {
      bg: 'bg-destructive/5',
      border: 'border-destructive/20',
      icon: 'text-destructive bg-destructive/10',
      value: 'text-destructive',
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={`relative overflow-hidden rounded-xl border ${styles.border} ${styles.bg} p-5`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
          <motion.p 
            key={value}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-3xl font-bold font-mono ${styles.value}`}
          >
            {value}
          </motion.p>
        </div>
        <div className={`rounded-lg p-3 ${styles.icon}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-background/5 pointer-events-none" />
    </motion.div>
  );
}
