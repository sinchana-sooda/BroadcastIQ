/**
 * BroadcastIQ - FastAPI Standard API Envelope and Error Types
 */

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiErrorDetail {
  loc?: (string | number)[];
  msg: string;
  type: string;
}

export interface ApiErrorResponse {
  success: false;
  detail: string | ApiErrorDetail[];
  status_code: number;
  timestamp: string;
}

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  service: string;
  timestamp: string;
  fastapi_uptime_seconds?: number;
}

export interface WebSocketMessage<T = unknown> {
  type: string;
  channel?: string;
  payload: T;
  timestamp: string;
}
