import { useMemo } from 'react';
import { BROADCAST_MODULES } from './types/modules.ts';
import { BroadcastStoreProvider, useBroadcastStore } from './services/broadcastStore.tsx';
import { AppShell } from './layouts/AppShell.tsx';
import { ModuleWorkspace } from './components/modules/ModuleWorkspace.tsx';

function AppInner() {
  const {
    activeModuleId,
    setActiveModuleId,
    connectionStatus,
    isCheckingStatus,
    refreshConnection,
  } = useBroadcastStore();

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
      connectionStatus={connectionStatus}
      isCheckingStatus={isCheckingStatus}
      onRefreshConnection={refreshConnection}
    >
      <ModuleWorkspace
        module={activeModule}
        connectionStatus={connectionStatus}
        onRefreshConnection={refreshConnection}
        isCheckingStatus={isCheckingStatus}
        onSelectModule={setActiveModuleId}
      />
    </AppShell>
  );
}

function App() {
  return (
    <BroadcastStoreProvider>
      <AppInner />
    </BroadcastStoreProvider>
  );
}

export default App;
