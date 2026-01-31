import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Loader2, FolderOpen, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConnectionStatus } from '@/types/test';

interface HeaderProps {
  onRunTests: (path: string) => void;
  isRunning: boolean;
  connectionStatus: ConnectionStatus;
}

export function Header({ onRunTests, isRunning, connectionStatus }: HeaderProps) {
  const [repositoryPath, setRepositoryPath] = useState('');

  const handleRunTests = () => {
    if (repositoryPath.trim()) {
      onRunTests(repositoryPath.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isRunning && repositoryPath.trim()) {
      handleRunTests();
    }
  };

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="border-b border-border bg-card/50 backdrop-blur-sm"
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-6">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 glow-primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Zap className="h-5 w-5 text-primary" />
            </motion.div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                PyPoint
              </h1>
              <p className="text-xs text-muted-foreground font-mono">
                Unit Testing Dashboard
              </p>
            </div>
          </div>

          {/* Repository Path Input */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <FolderOpen className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter repository path (e.g., /path/to/your/project)"
                value={repositoryPath}
                onChange={(e) => setRepositoryPath(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-10 bg-muted/50 border-border font-mono text-sm h-10"
                disabled={isRunning}
              />
            </div>
          </div>

          {/* Run Button & Status */}
          <div className="flex items-center gap-4">
            <ConnectionIndicator status={connectionStatus} />
            <Button
              onClick={handleRunTests}
              disabled={isRunning || !repositoryPath.trim()}
              className="min-w-[140px] gap-2 font-semibold"
              size="lg"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run Suite
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

function ConnectionIndicator({ status }: { status: ConnectionStatus }) {
  const statusConfig = {
    disconnected: { color: 'bg-muted-foreground', label: 'Disconnected' },
    connecting: { color: 'bg-warning animate-pulse', label: 'Connecting' },
    connected: { color: 'bg-success', label: 'Connected' },
    error: { color: 'bg-destructive', label: 'Error' },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className={`h-2 w-2 rounded-full ${config.color}`} />
      <span className="hidden sm:inline font-mono">{config.label}</span>
    </div>
  );
}
