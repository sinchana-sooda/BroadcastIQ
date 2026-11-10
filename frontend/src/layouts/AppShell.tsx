import React, { useState } from 'react';
import type { ModuleDefinition, ModuleId } from '../types/modules.ts';
import type { ConnectionStatus } from '../types/system.ts';
import { Header } from '../components/navigation/Header.tsx';
import { Sidebar } from '../components/navigation/Sidebar.tsx';
import { FooterStatus } from '../components/navigation/FooterStatus.tsx';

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
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const toggleCollapse = () => setIsCollapsed((prev) => !prev);
  const toggleMobile = () => setIsOpenMobile((prev) => !prev);

  const handleSelectModule = (id: ModuleId) => {
    onSelectModule(id);
    setIsOpenMobile(false);
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#0B151B] text-[#F1F7F7] overflow-hidden">
      {/* Top Navigation */}
      <Header
        connectionStatus={connectionStatus}
        isCheckingStatus={isCheckingStatus}
        onRefreshConnection={onRefreshConnection}
        isSidebarOpen={isOpenMobile}
        onToggleSidebar={toggleMobile}
      />

      {/* Middle Body: Sidebar + Main Content Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        <Sidebar
          activeModuleId={activeModule.id}
          onSelectModule={handleSelectModule}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          isOpenMobile={isOpenMobile}
          connectionStatus={connectionStatus}
        />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#0B151B]">
          {children}
        </main>
      </div>

      {/* Bottom Status / Telemetry Strip */}
      <FooterStatus
        connectionStatus={connectionStatus}
        activeModule={activeModule}
      />
    </div>
  );
};
