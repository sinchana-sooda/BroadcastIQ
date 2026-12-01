import React from 'react';
import { BROADCAST_MODULES, type ModuleId } from '../../types/modules.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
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

  const getModuleIcon = (iconName: string, active: boolean) => {
    const iconClass = active
      ? 'text-[#E6A23C]'
      : 'text-[#8E98A0] group-hover:text-[#F3F0E8] transition-colors';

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
    <aside className="w-[60px] bg-[#101820] border-r border-[#23313E] flex flex-col items-center py-3 select-none shrink-0 z-30">
      {/* Primary Navigation Rail */}
      <nav className="flex-1 w-full flex flex-col items-center gap-2">
        {BROADCAST_MODULES.map((module) => {
          const isActive = activeModuleId === module.id;

          // Notification Badges
          const badgeCount =
            module.id === 'field-connect'
              ? activeDispatchesCount
              : module.id === 'display-engine'
                ? pendingApprovalsCount
                : 0;

          return (
            <div key={module.id} className="relative group flex justify-center w-full">
              <button
                onClick={() => onSelectModule(module.id)}
                className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#17222B] border border-[#23313E] text-[#E6A23C] shadow-xs'
                    : 'text-[#8E98A0] hover:bg-[#17222B]/70 hover:text-[#F3F0E8]'
                }`}
                aria-label={module.name}
              >
                {/* Active Indicator Bar on Left Edge */}
                {isActive && (
                  <span className="absolute -left-[5px] top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#E6A23C]" />
                )}

                {/* Module Icon */}
                {getModuleIcon(module.iconName, isActive)}

                {/* Dynamic Notification Badge */}
                {badgeCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 text-[10px] font-mono font-bold rounded-full flex items-center justify-center ${
                      module.id === 'display-engine'
                        ? 'bg-[#E6A23C] text-[#101820]'
                        : 'bg-[#167D78] text-white'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>

              {/* Tooltip on Hover */}
              <div className="absolute left-[68px] top-1/2 -translate-y-1/2 hidden group-hover:flex items-center z-50 pointer-events-none">
                <div className="bg-[#101820] border border-[#23313E] text-[#F3F0E8] text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                  <div className="font-semibold text-xs text-[#F3F0E8]">{module.name}</div>
                  <div className="text-[10px] text-[#8E98A0] font-sans">{module.tagline}</div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Indian Bureau Desk Emblem at Bottom */}
      <div className="w-8 h-8 rounded-lg bg-[#17222B] border border-[#23313E] flex items-center justify-center text-[10px] font-mono font-bold text-[#167D78]">
        IN
      </div>
    </aside>
  );
};
