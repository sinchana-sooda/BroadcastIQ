import React, { useState, useEffect, useRef } from 'react';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { BROADCAST_MODULES, type ModuleId } from '../../types/modules.ts';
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

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutGrid':
        return <LayoutGridIcon size={16} className="text-[#167D78]" />;
      case 'Radio':
        return <RadioIcon size={16} className="text-[#C9423A]" />;
      case 'Layers':
        return <LayersIcon size={16} className="text-[#167D78]" />;
      case 'MapPin':
        return <MapPinIcon size={16} className="text-[#E6A23C]" />;
      case 'Tv':
        return <TvIcon size={16} className="text-[#167D78]" />;
      case 'Database':
        return <DatabaseIcon size={16} className="text-[#78838D]" />;
      default:
        return <RadioIcon size={16} className="text-[#167D78]" />;
    }
  };

  const handleSelectModule = (id: ModuleId) => {
    setActiveModuleId(id);
    handleClose();
  };

  const filteredModules = BROADCAST_MODULES.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.shortName.toLowerCase().includes(query.toLowerCase()) ||
      m.tagline.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-xs select-none"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl bg-[#131A26] border border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#1E293B] gap-3 bg-[#172033]/60">
          <SearchIcon size={18} className="text-[#14B8A6] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search newsroom modules, stories, moments or commands..."
            className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Escape') handleClose();
            }}
          />
          <button
            onClick={handleClose}
            className="p-1 text-[#94A3B8] hover:text-[#F8FAFC] rounded-md transition-colors cursor-pointer"
          >
            <XIcon size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-4">
          {/* Module Switcher Section */}
          <div>
            <div className="px-3 py-1.5 text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
              Studio Modules
            </div>
            <div className="space-y-1">
              {filteredModules.map((module) => (
                <button
                  key={module.id}
                  onClick={() => handleSelectModule(module.id)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left hover:bg-[#172033] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-[#0B0F17] border border-[#1E293B]">
                      {getModuleIcon(module.iconName)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[#F8FAFC] group-hover:text-[#00E5FF] transition-colors">
                        {module.name}
                      </div>
                      <div className="text-xs text-[#94A3B8] line-clamp-1">
                        {module.tagline}
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon size={14} className="text-[#64748B] group-hover:text-[#F8FAFC]" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Action Shortcuts */}
          <div>
            <div className="px-3 py-1.5 text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
              Broadcast Operational Actions
            </div>
            <div className="space-y-1">
              <button
                onClick={() => handleSelectModule('display-engine')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#172033] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <CheckCircle2Icon size={15} className="text-[#F59E0B]" />
                  <span>Review Pending Graphics Approvals ({pendingApprovalsCount})</span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">Display Studio</span>
              </button>

              <button
                onClick={() => handleSelectModule('field-connect')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#172033] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <AlertTriangleIcon size={15} className="text-[#00E5FF]" />
                  <span>Inspect Active Field Dispatches ({activeDispatchesCount})</span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">Field Connect</span>
              </button>

              <button
                onClick={() => handleSelectModule('story-context')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#172033] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                  <LayersIcon size={15} className="text-[#14B8A6]" />
                  <span>Open Active Story Timeline: Transit Modernization Act</span>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono">Story Context</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2 bg-[#0B0F17] border-t border-[#1E293B] flex items-center justify-between text-[11px] text-[#64748B]">
          <span>Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-[#172033] border border-[#1E293B] font-mono text-[#F8FAFC]">Esc</kbd> to exit</span>
          <span className="font-mono">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};
