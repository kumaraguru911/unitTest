export interface TestResult {
  name: string;
  status: 'pass' | 'fail' | 'error';
  duration: number;
  error_message?: string;
  timestamp?: Date;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type TestRunStatus = 'idle' | 'pending' | 'running' | 'completed';

export interface TestStats {
  total: number;
  passed: number;
  failed: number;
  errors: number;
}
