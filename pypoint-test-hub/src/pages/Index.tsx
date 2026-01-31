import { motion } from 'framer-motion';
import { useTestRunner } from '@/hooks/useTestRunner';
import { Header } from '@/components/dashboard/Header';
import { StatsBar } from '@/components/dashboard/StatsBar';
import { ResultsChart } from '@/components/dashboard/ResultsChart';
import { TestFeed } from '@/components/dashboard/TestFeed';

const Index = () => {
  const {
    results,
    status,
    connectionStatus,
    stats,
    runTests,
    clearResults,
    isRunning,
  } = useTestRunner();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header
        onRunTests={runTests}
        onClearResults={clearResults}
        isRunning={isRunning}
        connectionStatus={connectionStatus}
        hasResults={results.length > 0}
      />

      <main className="flex-1 container mx-auto px-6 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col gap-6 h-full"
        >
          {/* Stats Bar */}
          <StatsBar stats={stats} />

          {/* Chart + Test Feed Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[500px]">
            <div className="lg:col-span-1 order-2 lg:order-1">
              <ResultsChart stats={stats} />
            </div>
            <div className="lg:col-span-3 order-1 lg:order-2">
              <TestFeed results={results} status={status} />
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="border-t border-border py-4">
        <div className="container mx-auto px-6 flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>PyPoint v1.0.0</span>
          <span>
            {connectionStatus === 'connected' ? (
              <span className="text-success">● Connected</span>
            ) : (
              <span className="text-muted-foreground">Backend required: localhost:8000</span>
            )}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
