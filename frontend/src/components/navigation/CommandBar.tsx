import React, { useState, useEffect, useRef } from 'react';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { BROADCAST_MODULES, type ModuleId } from '../../types/modules.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  SearchIcon,
  RadioIcon,
  LayersIcon,
  MapPinIcon,
  TvIcon,
  DatabaseIcon,
  LayoutGridIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  XIcon,
} from '../icons/Icons.tsx';

export const CommandBar: React.FC = () => {
  const {
    isCommandBarOpen,
    setIsCommandBarOpen,
    setActiveModuleId,
    pendingApprovalsCount,
    activeDispatchesCount,
  } = useBroadcastStore();
  const { t } = useI18n();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandBarOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isCommandBarOpen]);

  if (!isCommandBarOpen) return null;

  const handleClose = () => {
    setQuery('');
    setIsCommandBarOpen(false);
  };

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

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutGrid':
        return <LayoutGridIcon size={16} className="text-[#14B8A6]" />;
      case 'Radio':
        return <RadioIcon size={16} className="text-[#EF4444]" />;
      case 'Layers':
        return <LayersIcon size={16} className="text-[#14B8A6]" />;
      case 'MapPin':
        return <MapPinIcon size={16} className="text-[#F59E0B]" />;
      case 'Tv':
        return <TvIcon size={16} className="text-[#22D3EE]" />;
      case 'Database':
        return <DatabaseIcon size={16} className="text-[#94A3B8]" />;
      default:
        return <RadioIcon size={16} className="text-[#14B8A6]" />;
    }
  };

  const handleSelectModule = (id: ModuleId) => {
    setActiveModuleId(id);
    handleClose();
  };

  const filteredModules = BROADCAST_MODULES.filter((m) => {
    const meta = getLocalizedModuleMeta(m.id);
    const q = query.toLowerCase();
    return (
      meta.name.toLowerCase().includes(q) ||
      meta.tagline.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-xs select-none"
      role="dialog"
      aria-modal="true"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl bg-[#101724] border border-[#32435E] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#222E42] gap-3 bg-[#161F30]">
          <SearchIcon size={18} className="text-[#14B8A6] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.commandBar.placeholder}
            className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Escape') handleClose();
            }}
          />
          <button
            onClick={handleClose}
            className="p-1 text-[#94A3B8] hover:text-[#F8FAFC] rounded-md transition-colors cursor-pointer"
            aria-label={t.app.close}
          >
            <XIcon size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-4">
          {/* Module Switcher Section */}
          <div>
            <div className="px-3 py-1.5 text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
              {t.commandBar.studioModules}
            </div>
            <div className="space-y-1">
              {filteredModules.map((module) => {
                const meta = getLocalizedModuleMeta(module.id);
                return (
                  <button
                    key={module.id}
                    onClick={() => handleSelectModule(module.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left hover:bg-[#161F30] transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-md bg-[#0B111C] border border-[#222E42]">
                        {getModuleIcon(module.iconName)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-[#F8FAFC] group-hover:text-[#14B8A6] transition-colors">
                          {meta.name}
                        </div>
                        <div className="text-xs text-[#94A3B8] line-clamp-1">
                          {meta.tagline}
                        </div>
                      </div>
                    </div>
                    <ChevronRightIcon size={14} className="text-[#64748B] group-hover:text-[#F8FAFC]" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Action Shortcuts */}
          <div>
            <div className="px-3 py-1.5 text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
              {t.commandBar.operationalActions}
            </div>
            <div className="space-y-1">
              <button
                onClick={() => handleSelectModule('display-engine')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#161F30] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <CheckCircle2Icon size={15} className="text-[#F59E0B]" />
                  <span>
                    {t.commandBar.reviewPendingGraphics} ({pendingApprovalsCount})
                  </span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">{t.modules.displayStudioName}</span>
              </button>

              <button
                onClick={() => handleSelectModule('field-connect')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#161F30] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <AlertTriangleIcon size={15} className="text-[#22D3EE]" />
                  <span>
                    {t.commandBar.inspectFieldDispatches} ({activeDispatchesCount})
                  </span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">{t.modules.fieldConnectName}</span>
              </button>

              <button
                onClick={() => handleSelectModule('story-context')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#161F30] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <LayersIcon size={15} className="text-[#14B8A6]" />
                  <span>{t.commandBar.openStoryTimeline}</span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">{t.modules.storyContextName}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2 bg-[#0B111C] border-t border-[#222E42] flex items-center justify-between text-[11px] text-[#64748B]">
          <span>{t.commandBar.tipEsc}</span>
          <span className="font-mono">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};
