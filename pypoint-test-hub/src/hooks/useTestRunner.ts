import { useState, useCallback, useRef, useEffect } from 'react';
import { TestResult, ConnectionStatus, TestRunStatus, TestStats } from '@/types/test';

interface UseTestRunnerOptions {
  wsUrl?: string;
}

interface UseTestRunnerReturn {
  results: TestResult[];
  status: TestRunStatus;
  connectionStatus: ConnectionStatus;
  stats: TestStats;
  runTests: (repositoryPath: string) => void;
  clearResults: () => void;
  isRunning: boolean;
}

export function useTestRunner(options: UseTestRunnerOptions = {}): UseTestRunnerReturn {
  const { wsUrl = 'ws://localhost:8000/ws/run-tests' } = options;
  
  const [results, setResults] = useState<TestResult[]>([]);
  const [status, setStatus] = useState<TestRunStatus>('idle');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const stats: TestStats = {
    total: results.length,
    passed: results.filter(r => r.status === 'pass').length,
    failed: results.filter(r => r.status === 'fail').length,
    errors: results.filter(r => r.status === 'error').length,
  };

  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const runTests = useCallback((repositoryPath: string) => {
    cleanup();
    setStatus('pending');
    setConnectionStatus('connecting');
    setResults([]);

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus('connected');
        setStatus('running');
        ws.send(JSON.stringify({ 
          action: 'run_tests', 
          repository_path: repositoryPath 
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'test_result') {
            const result: TestResult = {
              name: data.name,
              status: data.status,
              duration: data.duration ?? 0,
              error_message: data.error_message,
              timestamp: new Date(),
            };
            setResults(prev => [...prev, result]);
          } else if (data.type === 'run_complete') {
            setStatus('completed');
          } else if (data.type === 'status') {
            if (data.status === 'running') setStatus('running');
          } else if (data.type === 'error') {
            setConnectionStatus('error');
            setStatus('completed');
            setResults(prev => [
              ...prev,
              {
                name: 'Error',
                status: 'error' as const,
                duration: 0,
                error_message: data.message,
                timestamp: new Date(),
              },
            ]);
          }
          // Fallback: raw { name, status } from older backend
          else if (data.name && data.status) {
            const result: TestResult = {
              name: data.name,
              status: data.status,
              duration: data.duration ?? 0,
              error_message: data.error_message,
              timestamp: new Date(),
            };
            setResults(prev => [...prev, result]);
          }
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      ws.onerror = () => {
        setConnectionStatus('error');
        setStatus('idle');
      };

      ws.onclose = () => {
        setConnectionStatus('disconnected');
        if (status === 'running') {
          setStatus('completed');
        }
      };
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      setConnectionStatus('error');
      setStatus('idle');
    }
  }, [wsUrl, cleanup, status]);

  const clearResults = useCallback(() => {
    setResults([]);
    setStatus('idle');
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    results,
    status,
    connectionStatus,
    stats,
    runTests,
    clearResults,
    isRunning: status === 'running' || status === 'pending',
  };
}
