import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Clock, Terminal, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { TestResult, TestRunStatus } from '@/types/test';

interface TestFeedProps {
  results: TestResult[];
  status: TestRunStatus;
}

export function TestFeed({ results, status }: TestFeedProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new results arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [results]);

  return (
    <div className="flex flex-col h-full rounded-xl border border-terminal-border bg-terminal overflow-hidden">
      {/* Terminal Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-muted/30 border-b border-terminal-border">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-destructive/70" />
          <span className="h-3 w-3 rounded-full bg-warning/70" />
          <span className="h-3 w-3 rounded-full bg-success/70" />
        </div>
        <div className="flex items-center gap-2 ml-3 text-muted-foreground">
          <Terminal className="h-4 w-4" />
          <span className="text-sm font-mono">test-output</span>
        </div>
        <div className="ml-auto">
          <StatusBadge status={status} />
        </div>
      </div>

      {/* Terminal Content */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 terminal-scrollbar"
      >
        {results.length === 0 ? (
          <EmptyState status={status} />
        ) : (
          <AnimatePresence mode="popLayout">
            {results.map((result, index) => (
              <TestResultRow key={`${result.name}-${index}`} result={result} index={index} />
            ))}
          </AnimatePresence>
        )}
        
        {status === 'running' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-muted-foreground font-mono text-sm mt-2"
          >
            <span className="animate-pulse">▋</span>
            <span>Running tests...</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: TestRunStatus }) {
  const config = {
    idle: { label: 'Ready', className: 'text-muted-foreground bg-muted' },
    pending: { label: 'Pending', className: 'text-warning bg-warning/10' },
    running: { label: 'Running', className: 'text-primary bg-primary/10 animate-pulse' },
    completed: { label: 'Complete', className: 'text-success bg-success/10' },
  };

  const { label, className } = config[status];

  return (
    <span className={`px-2 py-1 rounded text-xs font-mono ${className}`}>
      {label}
    </span>
  );
}

function EmptyState({ status }: { status: TestRunStatus }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center h-full text-muted-foreground"
    >
      <Terminal className="h-12 w-12 mb-4 opacity-20" />
      <p className="text-sm font-mono text-center px-4">
        {status === 'idle' 
          ? 'Enter test directory or file path, then click "Run Suite"'
          : 'Waiting for test results...'}
      </p>
      <p className="text-xs mt-2 opacity-70">
        Path must exist. Use test_*.py files.
      </p>
    </motion.div>
  );
}

interface TestResultRowProps {
  result: TestResult;
  index: number;
}

function TestResultRow({ result, index }: TestResultRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasError = result.status !== 'pass' && result.error_message;

  const statusConfig = {
    pass: { 
      icon: CheckCircle2, 
      color: 'text-success', 
      bg: 'bg-success/10',
      label: 'PASS' 
    },
    fail: { 
      icon: XCircle, 
      color: 'text-destructive', 
      bg: 'bg-destructive/10',
      label: 'FAIL' 
    },
    error: { 
      icon: AlertTriangle, 
      color: 'text-warning', 
      bg: 'bg-warning/10',
      label: 'ERROR' 
    },
  };

  const config = statusConfig[result.status];
  const StatusIcon = config.icon;

  const timestamp = result.timestamp 
    ? new Date(result.timestamp).toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      })
    : '--:--:--';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3, delay: index * 0.02 }}
      className="mb-2"
    >
      <div 
        className={`flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors ${hasError ? 'cursor-pointer' : ''}`}
        onClick={() => hasError && setIsExpanded(!isExpanded)}
      >
        {/* Expand Arrow */}
        <div className="w-4">
          {hasError && (
            <motion.div
              initial={false}
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </motion.div>
          )}
        </div>

        {/* Timestamp */}
        <span className="text-xs font-mono text-muted-foreground min-w-[70px]">
          {timestamp}
        </span>

        {/* Status Badge */}
        <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-semibold ${config.color} ${config.bg}`}>
          <StatusIcon className="h-3 w-3" />
          {config.label}
        </span>

        {/* Test Name */}
        <span className="flex-1 font-mono text-sm text-foreground truncate">
          {result.name}
        </span>

        {/* Duration */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
          <Clock className="h-3 w-3" />
          {(result.duration ?? 0).toFixed(2)}ms
        </div>
      </div>

      {/* Error Message Expansion */}
      <AnimatePresence>
        {isExpanded && hasError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-8 mt-1 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
              <pre className="text-xs font-mono text-destructive/90 whitespace-pre-wrap overflow-x-auto">
                {result.error_message}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
