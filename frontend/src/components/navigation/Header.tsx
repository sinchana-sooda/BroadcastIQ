import React from 'react';
import { useLiveClock } from '../../hooks/useLiveClock.ts';
import { Button } from '../common/Button.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { ClockIcon, RefreshCwIcon, MenuIcon, XIcon } from '../icons/Icons.tsx';
import type { ConnectionStatus } from '../../types/system.ts';

export interface HeaderProps {
  connectionStatus: ConnectionStatus;
  isCheckingStatus: boolean;
  onRefreshConnection: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  connectionStatus,
  isCheckingStatus,
  onRefreshConnection,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  const { utcTime, localTime } = useLiveClock();

  return (
    <header className="h-16 border-b border-[#1E3544] bg-[#0B151B] px-5 flex items-center justify-between gap-4 sticky top-0 z-40 select-none">
      {/* Left: Brand Identity & Product Title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-[#8FA3AD] hover:text-[#F1F7F7] hover:bg-[#172832] rounded-lg transition-colors cursor-pointer"
          aria-label="Toggle navigation"
        >
          {isSidebarOpen ? <XIcon size={18} /> : <MenuIcon size={18} />}
        </button>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#172832] border border-[#28D7C0]/30 flex items-center justify-center">
            <span className="font-sans font-bold text-xs text-[#28D7C0]">B</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-base text-[#F1F7F7] tracking-tight">
              Broadcast<span className="text-[#28D7C0]">IQ</span>
            </span>
            <span className="hidden sm:inline text-xs text-[#8FA3AD] font-normal border-l border-[#1E3544] pl-2">
              Newsroom Intelligence
            </span>
          </div>
        </div>
      </div>

      {/* Middle: Newsroom Clocks */}
      <div className="hidden md:flex items-center gap-3 bg-[#172832]/80 px-3.5 py-1.5 rounded-lg border border-[#1E3544]">
        <div className="flex items-center gap-2">
          <ClockIcon size={14} className="text-[#28D7C0]" />
          <span className="text-xs text-[#8FA3AD]">UTC</span>
          <span className="font-mono text-xs font-medium text-[#F1F7F7]">
            {utcTime}
          </span>
        </div>
        <div className="w-px h-3.5 bg-[#1E3544]" />
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[#526A78]">Station:</span>
          <span className="font-mono text-xs text-[#8FA3AD]">
            {localTime}
          </span>
        </div>
      </div>

      {/* Right: Backend Connection & Refresh */}
      <div className="flex items-center gap-3">
        {connectionStatus === 'connected' ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#28D7C0]/10 border border-[#28D7C0]/25 text-xs text-[#28D7C0] font-medium">
            <StatusDot status="active" size="sm" pulse />
            <span>FastAPI Connected</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#172832] border border-[#1E3544] text-xs text-[#8FA3AD]">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              <span>
                {connectionStatus === 'connecting' ? 'Connecting to backend...' : 'Backend Disconnected'}
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={onRefreshConnection}
              isLoading={isCheckingStatus}
              title="Check FastAPI connection"
              className="px-2.5"
            >
              <RefreshCwIcon size={13} />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
