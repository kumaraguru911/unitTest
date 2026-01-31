import { motion } from 'framer-motion';
import { useTestRunner } from '@/hooks/useTestRunner';
import { Header } from '@/components/dashboard/Header';
import { StatsBar } from '@/components/dashboard/StatsBar';
import { TestFeed } from '@/components/dashboard/TestFeed';

const Index = () => {
  const { 
    results, 
    status, 
    connectionStatus, 
    stats, 
    runTests, 
    isRunning 
  } = useTestRunner();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header 
        onRunTests={runTests} 
        isRunning={isRunning} 
        connectionStatus={connectionStatus} 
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
          
          {/* Test Feed - Takes remaining height */}
          <div className="flex-1 min-h-[500px]">
            <TestFeed results={results} status={status} />
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4">
        <div className="container mx-auto px-6 flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>PyPoint v1.0.0</span>
          <span>WebSocket: ws://localhost:8000/ws/run-tests</span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
