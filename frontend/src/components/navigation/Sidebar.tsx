import React from 'react';
import { BROADCAST_MODULES, type ModuleId } from '../../types/modules.ts';
import {
  RadioIcon,
  SparklesIcon,
  VideoIcon,
  MonitorIcon,
  ArchiveIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../icons/Icons.tsx';
import type { ConnectionStatus } from '../../types/system.ts';

export interface SidebarProps {
  activeModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isOpenMobile: boolean;
  connectionStatus: ConnectionStatus;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModuleId,
  onSelectModule,
  isCollapsed,
  onToggleCollapse,
  isOpenMobile,
  connectionStatus,
}) => {
  const getModuleIcon = (iconName: string, active: boolean) => {
    const iconClass = active ? 'text-[#28D7C0]' : 'text-[#8FA3AD] group-hover:text-[#F1F7F7]';
    switch (iconName) {
      case 'Radio':
        return <RadioIcon size={20} className={iconClass} />;
      case 'Sparkles':
        return <SparklesIcon size={20} className={iconClass} />;
      case 'Video':
        return <VideoIcon size={20} className={iconClass} />;
      case 'Monitor':
        return <MonitorIcon size={20} className={iconClass} />;
      case 'Archive':
        return <ArchiveIcon size={20} className={iconClass} />;
      default:
        return <RadioIcon size={20} className={iconClass} />;
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/70 z-30 lg:hidden backdrop-blur-sm"
          onClick={onToggleCollapse}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-16 bottom-0 left-0 z-30 bg-[#0B151B] border-r border-[#1E3544] flex flex-col transition-all duration-200 select-none ${
          isCollapsed ? 'w-20' : 'w-72'
        } ${isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Navigation Header */}
        <div className="px-5 py-4 border-b border-[#1E3544]/60 flex items-center justify-between">
          {!isCollapsed && (
            <span className="text-xs font-medium text-[#8FA3AD] tracking-wide">
              Studio Modules
            </span>
          )}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg text-[#8FA3AD] hover:text-[#F1F7F7] hover:bg-[#172832] transition-colors ml-auto cursor-pointer"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRightIcon size={16} /> : <ChevronLeftIcon size={16} />}
          </button>
        </div>

        {/* 5 Official BroadcastIQ Modules */}
        <nav className="flex-1 px-3 py-3.5 space-y-1.5 overflow-y-auto">
          {BROADCAST_MODULES.map((module) => {
            const isActive = activeModuleId === module.id;
            return (
              <button
                key={module.id}
                onClick={() => onSelectModule(module.id)}
                className={`w-full group flex items-center rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                  isCollapsed ? 'justify-center p-3.5' : 'px-3.5 py-3 gap-3.5'
                } ${
                  isActive
                    ? 'bg-[#172832] text-[#F1F7F7] border border-[#28D7C0]/30 shadow-xs'
                    : 'text-[#8FA3AD] hover:text-[#F1F7F7] hover:bg-[#122028] border border-transparent'
                }`}
                title={isCollapsed ? `${module.name} - ${module.tagline}` : undefined}
              >
                <div className="shrink-0">
                  {getModuleIcon(module.iconName, isActive)}
                </div>

                {!isCollapsed && (
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium tracking-tight block truncate text-[#F1F7F7]">
                      {module.name}
                    </span>
                    <span className="text-xs text-[#8FA3AD] block truncate mt-0.5 font-normal">
                      {module.shortName}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Status Indicator */}
        <div className="p-4 border-t border-[#1E3544] bg-[#122028]/40">
          {!isCollapsed ? (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8FA3AD]">Engine Status</span>
              <span
                className={`font-medium ${
                  connectionStatus === 'connected' ? 'text-[#28D7C0]' : 'text-[#526A78]'
                }`}
              >
                {connectionStatus === 'connected' ? 'Connected' : 'Offline'}
              </span>
            </div>
          ) : (
            <div className="flex justify-center" title={`Backend: ${connectionStatus}`}>
              <div
                className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-[#28D7C0]' : 'bg-[#526A78]'
                }`}
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
