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
    <footer className="h-8 border-t border-[#1E3544] bg-[#0B151B] px-5 flex items-center justify-between text-xs text-[#8FA3AD] select-none shrink-0">
      <div className="flex items-center gap-2 truncate">
        <span className="text-[#F1F7F7] font-medium">{activeModule.name}</span>
        <span className="text-[#526A78] hidden sm:inline">—</span>
        <span className="text-[#526A78] hidden sm:inline">{activeModule.tagline}</span>
      </div>

      <div className="flex items-center gap-4 shrink-0 text-xs text-[#526A78]">
        <span>
          FastAPI:{' '}
          <span className={connectionStatus === 'connected' ? 'text-[#28D7C0]' : 'text-[#8FA3AD]'}>
            {connectionStatus === 'connected' ? 'Online' : 'Not Connected'}
          </span>
        </span>
        <span className="hidden md:inline">|</span>
        <span className="hidden md:inline">BroadcastIQ v1.0</span>
      </div>
    </footer>
  );
};
