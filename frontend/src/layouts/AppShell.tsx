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
    <div className="min-h-screen h-screen flex flex-col bg-[#F3F0E8] text-[#101820] overflow-hidden font-sans">
      {/* Top Global Telemetry Bar (48px) - Deep Ink Masthead */}
      <Header
        connectionStatus={connectionStatus}
        isCheckingStatus={isCheckingStatus}
        onRefreshConnection={onRefreshConnection}
        activeModuleId={activeModule.id}
        onSelectModule={onSelectModule}
      />

      {/* Middle Workspace: 60px Nav Rail + Main View Canvas */}
      <div className="flex-1 flex min-h-0 relative">
        <Sidebar
          activeModuleId={activeModule.id}
          onSelectModule={onSelectModule}
        />

        {/* Warm Ivory Editorial Canvas */}
        <main className="flex-1 overflow-y-auto p-3 lg:p-4 bg-[#F3F0E8] text-[#101820] focus:outline-none">
          {children}
        </main>
      </div>

      {/* Bottom Telemetry Strip (28px) */}
      <FooterStatus
        connectionStatus={connectionStatus}
        activeModule={activeModule}
      />

      {/* Global Command Bar / Palette (Ctrl+K / Cmd+K) */}
      <CommandBar />
    </div>
  );
};
