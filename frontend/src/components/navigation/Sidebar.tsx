import React from 'react';
import { BROADCAST_MODULES, type ModuleId } from '../../types/modules.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  LayoutGridIcon,
  RadioIcon,
  LayersIcon,
  MapPinIcon,
  TvIcon,
  DatabaseIcon,
} from '../icons/Icons.tsx';

export interface SidebarProps {
  activeModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModuleId,
  onSelectModule,
}) => {
  const { pendingApprovalsCount, activeDispatchesCount } = useBroadcastStore();
  const { t } = useI18n();

  const getLocalizedModuleMeta = (id: ModuleId) => {
    switch (id) {
      case 'command-center':
        return { name: t.modules.commandCenterName, tagline: t.modules.commandCenterTagline };
      case 'realtime-intelligence':
        return { name: t.modules.liveIntelligenceName, tagline: t.modules.liveIntelligenceTagline };
      case 'story-context':
        return { name: t.modules.storyContextName, tagline: t.modules.storyContextTagline };
      case 'field-connect':
        return { name: t.modules.fieldConnectName, tagline: t.modules.fieldConnectTagline };
      case 'display-engine':
        return { name: t.modules.displayStudioName, tagline: t.modules.displayStudioTagline };
      case 'broadcast-memory':
        return { name: t.modules.broadcastMemoryName, tagline: t.modules.broadcastMemoryTagline };
    }
  };

  const getModuleIcon = (iconName: string, active: boolean) => {
    const iconClass = active
      ? 'text-[#14B8A6]'
      : 'text-[#94A3B8] group-hover:text-[#F8FAFC] transition-colors';

    switch (iconName) {
      case 'LayoutGrid':
        return <LayoutGridIcon size={19} className={iconClass} />;
      case 'Radio':
        return <RadioIcon size={19} className={iconClass} />;
      case 'Layers':
        return <LayersIcon size={19} className={iconClass} />;
      case 'MapPin':
        return <MapPinIcon size={19} className={iconClass} />;
      case 'Tv':
        return <TvIcon size={19} className={iconClass} />;
      case 'Database':
        return <DatabaseIcon size={19} className={iconClass} />;
      default:
        return <RadioIcon size={19} className={iconClass} />;
    }
  };

  return (
    <aside className="w-full sm:w-[64px] bg-[#0B111C] border-r border-[#222E42] flex sm:flex-col items-center py-1.5 sm:py-3 px-2 sm:px-0 select-none shrink-0 z-30 overflow-x-auto sm:overflow-visible newsroom-panel">
      {/* Primary Navigation Rail */}
      <nav className="flex-1 w-full flex flex-row sm:flex-col items-center justify-around sm:justify-start gap-1.5 sm:gap-2.5" aria-label={t.commandBar.studioModules}>
        {BROADCAST_MODULES.map((module) => {
          const isActive = activeModuleId === module.id;
          const meta = getLocalizedModuleMeta(module.id);

          const badgeCount =
            module.id === 'field-connect'
              ? activeDispatchesCount
              : module.id === 'display-engine'
                ? pendingApprovalsCount
                : 0;

          return (
            <div key={module.id} className="relative group flex justify-center sm:w-full">
              <button
                onClick={() => onSelectModule(module.id)}
                className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#161F30] border border-[#14B8A6]/50 text-[#14B8A6] shadow-xs'
                    : 'text-[#94A3B8] hover:bg-[#161F30] hover:text-[#F8FAFC]'
                }`}
                aria-label={meta.name}
                aria-current={isActive ? 'page' : undefined}
              >
                {/* Active Indicator Bar */}
                {isActive && (
                  <span className="hidden sm:block absolute -left-[6px] top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#14B8A6]" />
                )}

                {getModuleIcon(module.iconName, isActive)}

                {badgeCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 text-[10px] font-mono font-bold rounded-full flex items-center justify-center ${
                      module.id === 'display-engine'
                        ? 'bg-[#F59E0B] text-[#090E17]'
                        : 'bg-[#14B8A6] text-[#090E17]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>

              {/* Desktop Hover Tooltip */}
              <div className="hidden sm:group-hover:flex absolute left-[72px] top-1/2 -translate-y-1/2 items-center z-50 pointer-events-none">
                <div className="bg-[#101724] border border-[#32435E] text-[#F8FAFC] text-xs font-medium px-3 py-2 rounded-lg shadow-2xl whitespace-nowrap">
                  <div className="font-semibold text-xs text-[#F8FAFC]">{meta.name}</div>
                  <div className="text-[11px] text-[#94A3B8] font-sans mt-0.5">{meta.tagline}</div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Station Desk Indicator */}
      <div className="hidden sm:flex w-9 h-8 rounded-lg bg-[#0B111C] border border-[#222E42] items-center justify-center text-[10px] font-mono font-bold text-[#14B8A6]">
        PCR
      </div>
    </aside>
  );
};
