import { useState, useMemo } from 'react';
import { BROADCAST_MODULES, type ModuleId } from './types/modules.ts';
import { useSystemStatus } from './hooks/useSystemStatus.ts';
import { AppShell } from './layouts/AppShell.tsx';
import { ModuleWorkspace } from './components/modules/ModuleWorkspace.tsx';

function App() {
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('realtime-intelligence');
  const { engineState, isChecking, checkConnection } = useSystemStatus();

  const activeModule = useMemo(() => {
    return (
      BROADCAST_MODULES.find((m) => m.id === activeModuleId) ||
      BROADCAST_MODULES[0]
    );
  }, [activeModuleId]);

  return (
    <AppShell
      activeModule={activeModule}
      onSelectModule={setActiveModuleId}
      connectionStatus={engineState.status}
      isCheckingStatus={isChecking}
      onRefreshConnection={checkConnection}
    >
      <ModuleWorkspace
        module={activeModule}
        connectionStatus={engineState.status}
        onRefreshConnection={checkConnection}
        isCheckingStatus={isChecking}
      />
    </AppShell>
  );
}

export default App;
