import { useMemo } from 'react';
import { BROADCAST_MODULES } from './types/modules.ts';
import { I18nProvider } from './i18n/I18nContext.tsx';
import { BroadcastStoreProvider, useBroadcastStore } from './services/broadcastStore.tsx';
import { AppShell } from './layouts/AppShell.tsx';
import { ModuleWorkspace } from './components/modules/ModuleWorkspace.tsx';
import { CheckCircle2Icon } from './components/icons/Icons.tsx';

function AppInner() {
  const {
    activeModuleId,
    setActiveModuleId,
    connectionStatus,
    isCheckingStatus,
    refreshConnection,
    toastMessage,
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
      {/* Global Non-Blocking Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-14 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#101724] border border-[#14B8A6]/60 text-[#F8FAFC] shadow-2xl text-xs font-medium max-w-md"
        >
          <CheckCircle2Icon size={15} className="text-[#14B8A6] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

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
    <I18nProvider>
      <BroadcastStoreProvider>
        <AppInner />
      </BroadcastStoreProvider>
    </I18nProvider>
  );
}

export default App;
