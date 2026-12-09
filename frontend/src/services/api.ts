/**
 * BroadcastIQ - Lightweight FastAPI HTTP Client
 */

import type { ApiResponse, HealthCheckResponse } from '../types/api.ts';

export interface TranscriptionSegmentDto {
  id?: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export interface TranscriptionResponse {
  success: boolean;
  language?: string;
  detectedLanguage?: string;
  requestedLanguage?: string;
  autoDetected?: boolean;
  duration?: number;
  text?: string;
  segments?: TranscriptionSegmentDto[];
  message?: string;
}

export interface TranslatedSegmentDto {
  id: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export interface TranslationResponse {
  success: boolean;
  sourceLanguage?: string;
  targetLanguage?: string;
  provider?: string;
  identity?: boolean;
  segments?: TranslatedSegmentDto[];
  message?: string;
}

const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'http://localhost:8000/api/v1';

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as ApiResponse<T>;
      return data;
    } catch (error) {
      return {
        success: false,
        data: null as unknown as T,
        message: error instanceof Error ? error.message : 'Unknown network error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  public async post<T, B = unknown>(endpoint: string, body?: B): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as ApiResponse<T>;
      return data;
    } catch (error) {
      return {
        success: false,
        data: null as unknown as T,
        message: error instanceof Error ? error.message : 'Unknown network error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  private extractErrorMessage(payload: unknown, status: number): string {
    const body = payload as { detail?: unknown; message?: unknown } | null;
    const detail = body?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((item) =>
          item && typeof item === 'object' && 'msg' in item && typeof item.msg === 'string'
            ? item.msg
            : JSON.stringify(item)
        )
        .join('; ');
    }
    if (typeof body?.message === 'string') return body.message;
    return `HTTP ${status}`;
  }

  public async transcribeMedia(
    file: File,
    language: string
  ): Promise<TranscriptionResponse> {
    const url = `${this.baseUrl}/transcribe`;
    const form = new FormData();
    form.append('file', file);
    form.append('language', language);
    try {
      const response = await fetch(url, { method: 'POST', body: form });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { success: false, message: this.extractErrorMessage(payload, response.status) };
      }
      return payload as TranscriptionResponse;
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : 'Network error' };
    }
  }

  public async translateTranscript(
    segments: TranscriptionSegmentDto[],
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<TranslationResponse> {
    const url = `${this.baseUrl}/translate`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          sourceLanguage,
          targetLanguage,
          segments: segments.map((segment) => ({
            id: segment.id,
            startSeconds: segment.startSeconds,
            endSeconds: segment.endSeconds,
            text: segment.text,
          })),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { success: false, message: this.extractErrorMessage(payload, response.status) };
      }
      return payload as TranslationResponse;
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : 'Network error' };
    }
  }

  public async checkHealth(): Promise<HealthCheckResponse | null> {
    try {
      // Ping standard FastAPI healthcheck
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) return null;
      return (await response.json()) as HealthCheckResponse;
    } catch {
      return null;
    }
  }
}

export const apiClient = new ApiClient();
