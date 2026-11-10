import { useState, useCallback, useEffect } from 'react';
import type { SystemEngineState } from '../types/system.ts';
import { apiClient } from '../services/api.ts';
import { broadcastSocket } from '../services/websocket.ts';

export function useSystemStatus() {
  const [engineState, setEngineState] = useState<SystemEngineState>({
    status: 'disconnected',
    fastApiUrl: apiClient.getBaseUrl(),
    wsUrl: broadcastSocket.getUrl(),
    isEngineActive: false,
    errorMessage: 'FastAPI backend server is not running or unreachable.',
  });
  const [isChecking, setIsChecking] = useState<boolean>(false);

  const checkConnection = useCallback(async () => {
    setIsChecking(true);
    setEngineState((prev) => ({ ...prev, status: 'connecting' }));

    const health = await apiClient.checkHealth();
    if (health && health.status === 'healthy') {
      setEngineState((prev) => ({
        ...prev,
        status: 'connected',
        isEngineActive: true,
        lastPing: new Date().toISOString(),
        errorMessage: undefined,
      }));
    } else {
      setEngineState((prev) => ({
        ...prev,
        status: 'disconnected',
        isEngineActive: false,
        lastPing: new Date().toISOString(),
        errorMessage: 'Backend service offline. Run FastAPI on port 8000 to connect.',
      }));
    }
    setIsChecking(false);
  }, []);

  // Verify connection in background on mount
  useEffect(() => {
    let active = true;

    async function probeBackend() {
      const health = await apiClient.checkHealth();
      if (!active) return;

      if (health && health.status === 'healthy') {
        setEngineState((prev) => ({
          ...prev,
          status: 'connected',
          isEngineActive: true,
          lastPing: new Date().toISOString(),
          errorMessage: undefined,
        }));
      }
    }

    void probeBackend();

    return () => {
      active = false;
    };
  }, []);

  return {
    engineState,
    isChecking,
    checkConnection,
    isOnline: engineState.status === 'connected',
    statusLabel:
      engineState.status === 'connected'
        ? 'Connected'
        : engineState.status === 'connecting'
          ? 'Connecting...'
          : 'Disconnected',
  };
}
