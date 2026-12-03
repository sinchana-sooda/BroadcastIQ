import React from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import type { ModuleDefinition, ModuleId } from '../../types/modules.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';

export interface FooterStatusProps {
  connectionStatus: ConnectionStatus;
  activeModule: ModuleDefinition;
}

export const FooterStatus: React.FC<FooterStatusProps> = ({
  connectionStatus,
  activeModule,
}) => {
  const { t, asrLanguage } = useI18n();

  const getModuleInfo = (id: ModuleId) => {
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

  const info = getModuleInfo(activeModule.id);

  return (
    <footer className="h-7 border-t border-[#222E42] bg-[#101724] px-4 flex items-center justify-between text-[11px] text-[#94A3B8] select-none shrink-0 font-mono">
      <div className="flex items-center gap-2 truncate min-w-0">
        <span className="text-[#14B8A6] font-semibold uppercase shrink-0">{info.name}</span>
        <span className="text-[#32435E] hidden sm:inline">—</span>
        <span className="text-[#64748B] hidden sm:inline font-sans truncate">{info.tagline}</span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden lg:inline text-[#64748B]">
          ASR: <span className="text-[#E2E8F0]">{asrLanguage}</span>
        </span>
        <span className="text-[#222E42] hidden lg:inline">|</span>
        <span>
          <span className={connectionStatus === 'connected' ? 'text-[#10B981] font-semibold' : 'text-[#94A3B8]'}>
            {connectionStatus === 'connected' ? t.app.apiLive : t.app.apiStandby}
          </span>
        </span>
        <span className="text-[#222E42] hidden md:inline">|</span>
        <span className="text-[#64748B] hidden md:inline">{t.app.footerSystemSpec}</span>
      </div>
    </footer>
  );
};
