/**
 * BroadcastIQ - System Telemetry and Connection Contracts
 */

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface SystemEngineState {
  status: ConnectionStatus;
  fastApiUrl: string;
  wsUrl: string;
  lastPing?: string;
  errorMessage?: string;
  isEngineActive: boolean;
}

export interface PipelineModuleStatus {
  moduleId: string;
  name: string;
  ready: boolean;
  state: 'not-connected' | 'initializing' | 'operational' | 'disabled';
}
