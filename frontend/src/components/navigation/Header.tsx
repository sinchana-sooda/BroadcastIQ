import React from 'react';
import { useLiveClock } from '../../hooks/useLiveClock.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { ClockIcon, RefreshCwIcon, CommandIcon, SearchIcon, LayoutGridIcon } from '../icons/Icons.tsx';
import type { ConnectionStatus } from '../../types/system.ts';
import type { ModuleId } from '../../types/modules.ts';

export interface HeaderProps {
  connectionStatus: ConnectionStatus;
  isCheckingStatus: boolean;
  onRefreshConnection: () => void;
  activeModuleId?: ModuleId;
  onSelectModule?: (id: ModuleId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  connectionStatus,
  isCheckingStatus,
  onRefreshConnection,
  activeModuleId = 'command-center',
  onSelectModule,
}) => {
  const { istTime, utcTime, istDate } = useLiveClock();
  const { setIsCommandBarOpen, isDemoAudioLoaded } = useBroadcastStore();

  return (
    <header className="h-12 border-b border-[#23313E] bg-[#101820] px-3 lg:px-4 flex items-center justify-between gap-4 sticky top-0 z-40 select-none text-[#F3F0E8]">
      {/* Left: Indian Newsroom Masthead & Branding */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onSelectModule && onSelectModule('command-center')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
          title="Return to Master Newsroom Desk"
        >
          <div className="w-7 h-7 rounded bg-[#17222B] border border-[#167D78]/50 flex items-center justify-center shadow-xs group-hover:border-[#E6A23C] transition-colors">
            <span className="font-bold text-xs text-[#E6A23C]">B<span className="text-[#167D78]">IQ</span></span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-bold text-sm tracking-tight text-[#F3F0E8] group-hover:text-[#E6A23C] transition-colors">
                Broadcast<span className="text-[#167D78]">IQ</span>
              </span>
              <span className="hidden sm:inline-block text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#E6A23C]/20 border border-[#E6A23C]/40 text-[#E6A23C]">
                INDIA DESK
              </span>
            </div>
          </div>
        </button>

        {/* View Switcher Pill */}
        {onSelectModule && (
          <div className="hidden xl:flex items-center p-0.5 rounded-lg bg-[#17222B] border border-[#23313E] text-[11px] font-mono ml-2">
            <button
              onClick={() => onSelectModule('command-center')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeModuleId === 'command-center'
                  ? 'bg-[#167D78] text-white font-bold'
                  : 'text-[#8E98A0] hover:text-[#F3F0E8]'
              }`}
            >
              <LayoutGridIcon size={12} />
              <span>Overview Desk (All 5)</span>
            </button>
            <button
              onClick={() => onSelectModule('realtime-intelligence')}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeModuleId !== 'command-center'
                  ? 'bg-[#167D78] text-white font-bold'
                  : 'text-[#8E98A0] hover:text-[#F3F0E8]'
              }`}
            >
              <span>Module Focus</span>
            </button>
          </div>
        )}
      </div>

      {/* Center: Live Indian Standard Time & UTC Dual Clocks */}
      <div className="hidden md:flex items-center gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 bg-[#17222B] px-3 py-1 rounded-md border border-[#23313E]">
          <ClockIcon size={13} className="text-[#E6A23C]" />
          <span className="text-[#8E98A0]">IST:</span>
          <span className="text-[#F3F0E8] font-bold">{istTime}</span>
          <span className="text-[#23313E]">|</span>
          <span className="text-[#8E98A0]">UTC:</span>
          <span className="text-[#8E98A0]">{utcTime}</span>
          <span className="text-[#23313E]">|</span>
          <span className="text-[#8E98A0] hidden lg:inline">{istDate}</span>
        </div>

        {/* Feed Health Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#17222B] border border-[#23313E] text-[11px]">
          <span className="text-[#78838D]">INGEST:</span>
          {isDemoAudioLoaded ? (
            <span className="text-[#167D78] font-medium flex items-center gap-1.5 font-mono">
              <StatusDot status="approved" size="sm" pulse={false} />
              DD-SDI-01 SYNC
            </span>
          ) : (
            <span className="text-[#8E98A0] flex items-center gap-1.5 font-mono">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              STANDBY
            </span>
          )}
        </div>
      </div>

      {/* Right: Search / Command Palette & Engine Health */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setIsCommandBarOpen(true)}
          className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#17222B] border border-[#23313E] text-xs text-[#8E98A0] hover:text-[#F3F0E8] hover:border-[#35485B] transition-colors cursor-pointer"
          title="Open Command Palette (Ctrl+K)"
        >
          <SearchIcon size={13} className="text-[#E6A23C]" />
          <span className="hidden sm:inline">Search Newsroom</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[10px] bg-[#101820] border border-[#23313E] rounded text-[#8E98A0] font-mono">
            <CommandIcon size={10} />K
          </kbd>
        </button>

        {/* Backend Connection Badge */}
        {connectionStatus === 'connected' ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#167D78]/20 border border-[#167D78]/40 text-xs text-[#167D78] font-medium font-mono">
            <StatusDot status="approved" size="sm" pulse />
            <span className="hidden sm:inline">API: Live</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#17222B] border border-[#23313E] text-xs text-[#8E98A0] font-mono">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              <span className="hidden sm:inline">API: Standby</span>
            </div>
            <button
              onClick={onRefreshConnection}
              disabled={isCheckingStatus}
              title="Test backend connection"
              className="p-1.5 rounded-md bg-[#17222B] border border-[#23313E] text-[#8E98A0] hover:text-[#F3F0E8] cursor-pointer"
            >
              <RefreshCwIcon size={12} className={isCheckingStatus ? 'animate-spin' : ''} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
