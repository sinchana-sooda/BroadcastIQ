/**
 * BroadcastIQ - Lightweight & Extensible WebSocket Service
 */

import type { ConnectionStatus } from '../types/system.ts';
import type { WebSocketMessage } from '../types/api.ts';

const WS_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WS_BASE_URL) ||
  'ws://localhost:8000/ws/broadcast';

export type MessageListener<T = unknown> = (data: WebSocketMessage<T>) => void;
export type StatusListener = (status: ConnectionStatus) => void;

export class BroadcastWebSocket {
  private socket: WebSocket | null = null;
  private url: string;
  private messageListeners: Set<MessageListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private currentStatus: ConnectionStatus = 'disconnected';

  constructor(url: string = WS_BASE_URL) {
    this.url = url;
  }

  public getStatus(): ConnectionStatus {
    return this.currentStatus;
  }

  public getUrl(): string {
    return this.url;
  }

  public connect(): void {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.updateStatus('connecting');

    try {
      this.socket = new WebSocket(this.url);

      this.socket.onopen = () => {
        this.updateStatus('connected');
      };

      this.socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as WebSocketMessage;
          this.notifyMessage(parsed);
        } catch {
          // Non-JSON message payload
          this.notifyMessage({
            type: 'raw',
            payload: event.data,
            timestamp: new Date().toISOString(),
          });
        }
      };

      this.socket.onerror = () => {
        this.updateStatus('error');
      };

      this.socket.onclose = () => {
        this.updateStatus('disconnected');
        this.socket = null;
      };
    } catch {
      this.updateStatus('error');
    }
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.updateStatus('disconnected');
  }

  public send<T = unknown>(data: T): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.socket.send(typeof data === 'string' ? data : JSON.stringify(data));
    return true;
  }

  public onMessage(listener: MessageListener): () => void {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  public onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.currentStatus);
    return () => this.statusListeners.delete(listener);
  }

  private updateStatus(status: ConnectionStatus): void {
    this.currentStatus = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  private notifyMessage(message: WebSocketMessage): void {
    this.messageListeners.forEach((listener) => listener(message));
  }
}

export const broadcastSocket = new BroadcastWebSocket();
