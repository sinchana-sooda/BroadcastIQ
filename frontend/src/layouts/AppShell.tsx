import React from 'react';
import type { ModuleDefinition, ModuleId } from '../types/modules.ts';
import type { ConnectionStatus } from '../types/system.ts';
import { Header } from '../components/navigation/Header.tsx';
import { Sidebar } from '../components/navigation/Sidebar.tsx';
import { FooterStatus } from '../components/navigation/FooterStatus.tsx';
import { CommandBar } from '../components/navigation/CommandBar.tsx';

export interface AppShellProps {
  children: React.ReactNode;
  activeModule: ModuleDefinition;
  onSelectModule: (id: ModuleId) => void;
  connectionStatus: ConnectionStatus;
  isCheckingStatus: boolean;
  onRefreshConnection: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  activeModule,
  onSelectModule,
  connectionStatus,
  isCheckingStatus,
  onRefreshConnection,
}) => {
  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#090E17] text-[#F8FAFC] overflow-hidden font-sans newsroom-surface">
      {/* Top Global Telemetry & Masthead Bar */}
      <Header
        connectionStatus={connectionStatus}
        isCheckingStatus={isCheckingStatus}
        onRefreshConnection={onRefreshConnection}
        activeModuleId={activeModule.id}
        onSelectModule={onSelectModule}
      />

      {/* Middle Workspace: Responsive Navigation Rail + Main Canvas */}
      <div className="flex-1 flex flex-col sm:flex-row min-h-0 relative">
        <Sidebar
          activeModuleId={activeModule.id}
          onSelectModule={onSelectModule}
        />

        {/* Deep Midnight Navy Broadcast Control Room Canvas */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5 bg-[#090E17] text-[#F8FAFC] focus:outline-none newsroom-surface">
          {children}
        </main>
      </div>

      {/* Bottom Telemetry Strip */}
      <FooterStatus
        connectionStatus={connectionStatus}
        activeModule={activeModule}
      />

      {/* Global Command Bar / Palette (Ctrl+K / Cmd+K) */}
      <CommandBar />
    </div>
  );
};
