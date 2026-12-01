import React from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import type { ModuleDefinition } from '../../types/modules.ts';

export interface FooterStatusProps {
  connectionStatus: ConnectionStatus;
  activeModule: ModuleDefinition;
}

export const FooterStatus: React.FC<FooterStatusProps> = ({
  connectionStatus,
  activeModule,
}) => {
  return (
    <footer className="h-7 border-t border-[#23313E] bg-[#101820] px-4 flex items-center justify-between text-[11px] text-[#8E98A0] select-none shrink-0 font-mono">
      <div className="flex items-center gap-2 truncate">
        <span className="text-[#E6A23C] font-semibold">{activeModule.name.toUpperCase()}</span>
        <span className="text-[#23313E]">—</span>
        <span className="text-[#78838D] hidden sm:inline font-sans truncate">{activeModule.tagline}</span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span>
          NEWSROOM ENGINE:{' '}
          <span className={connectionStatus === 'connected' ? 'text-[#167D78] font-bold' : 'text-[#78838D]'}>
            {connectionStatus === 'connected' ? 'FASTAPI ONLINE' : 'STANDBY'}
          </span>
        </span>
        <span className="text-[#23313E]">|</span>
        <span className="text-[#78838D] hidden md:inline">SYSTEM: INDIAN NEWSROOM BROADCAST SPEC</span>
      </div>
    </footer>
  );
};
