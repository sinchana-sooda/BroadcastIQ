import React, { useState, useRef, useEffect } from 'react';
import { useLiveClock } from '../../hooks/useLiveClock.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  SPOKEN_LANGUAGE_OPTIONS,
  TRANSCRIPT_LANGUAGE_OPTIONS,
  UI_LANGUAGE_REGISTRY,
  type UiLanguage,
} from '../../i18n/types.ts';
import { StatusDot } from '../common/StatusDot.tsx';
import {
  ClockIcon,
  RefreshCwIcon,
  CommandIcon,
  SearchIcon,
  LayoutGridIcon,
  GlobeIcon,
  ChevronDownIcon,
} from '../icons/Icons.tsx';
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
  const { setIsCommandBarOpen, isDemoAudioLoaded, isPlaying } = useBroadcastStore();
  const {
    uiLanguage,
    setUiLanguage,
    spokenLanguage,
    setSpokenLanguage,
    transcriptLanguage,
    setTranscriptLanguage,
    t,
  } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const currentLangMeta = UI_LANGUAGE_REGISTRY.find((l) => l.code === uiLanguage) || UI_LANGUAGE_REGISTRY[0];

  return (
    <header className="h-12 border-b border-[#222E42] bg-[#101724] px-3 lg:px-4 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-40 select-none text-[#F8FAFC] shrink-0">
      {/* Left: National Newsroom Masthead & Branding */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={() => onSelectModule && onSelectModule('command-center')}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
          title={t.app.overviewDesk}
        >
          <div className="w-7 h-7 rounded-md bg-[#161F30] border border-[#14B8A6]/40 flex items-center justify-center group-hover:border-[#14B8A6] transition-colors">
            <span className="font-mono font-bold text-xs text-[#F8FAFC]">
              B<span className="text-[#14B8A6]">IQ</span>
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base tracking-tight text-[#F8FAFC] group-hover:text-[#14B8A6] transition-colors">
                Broadcast<span className="text-[#14B8A6]">IQ</span>
              </span>
              <span className="hidden lg:inline-block text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#161F30] border border-[#222E42] text-[#94A3B8] uppercase">
                {t.app.brandSubtitle}
              </span>
            </div>
          </div>
        </button>

        {/* View Switcher Pill */}
        {onSelectModule && (
          <div className="hidden xl:flex items-center p-0.5 rounded-lg bg-[#0B111C] border border-[#222E42] text-[11px] font-medium ml-2">
            <button
              onClick={() => onSelectModule('command-center')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                activeModuleId === 'command-center'
                  ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <LayoutGridIcon size={12} />
              <span>{t.app.overviewDesk}</span>
            </button>
            <button
              onClick={() => onSelectModule(activeModuleId === 'command-center' ? 'realtime-intelligence' : activeModuleId)}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                activeModuleId !== 'command-center'
                  ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <span>{t.app.moduleFocus}</span>
            </button>
          </div>
        )}
      </div>

      {/* Center: Live IST & UTC Broadcast Clocks + Honest Ingest Status */}
      <div className="hidden md:flex items-center gap-2.5 text-xs font-mono">
        <div className="flex items-center gap-2 bg-[#0B111C] px-3 py-1 rounded-md border border-[#222E42]">
          <ClockIcon size={13} className="text-[#14B8A6]" />
          <span className="text-[#64748B]">IST</span>
          <span className="text-[#F8FAFC] font-semibold tabular-nums">{istTime}</span>
          <span className="text-[#222E42]">|</span>
          <span className="text-[#64748B]">UTC</span>
          <span className="text-[#94A3B8] tabular-nums">{utcTime}</span>
          <span className="text-[#222E42] hidden lg:inline">|</span>
          <span className="text-[#94A3B8] hidden lg:inline">{istDate}</span>
        </div>

        {/* Feed Health Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B111C] border border-[#222E42] text-[11px]">
          {isDemoAudioLoaded ? (
            <span className={`font-semibold flex items-center gap-1.5 ${isPlaying ? 'text-[#EF4444]' : 'text-[#14B8A6]'}`}>
              <StatusDot status={isPlaying ? 'alert' : 'teal'} size="sm" pulse={isPlaying} />
              {isPlaying ? t.live.onAir : t.app.ingestSync}
            </span>
          ) : (
            <span className="text-[#94A3B8] flex items-center gap-1.5">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              {t.app.ingestStandby}
            </span>
          )}
        </div>
      </div>

      {/* Right: Language Switcher, Command Palette & API Status */}
      <div className="flex items-center gap-2 shrink-0">
        {/* India Multilingual Selector */}
        <div className="relative" ref={langMenuRef}>
          <button
            onClick={() => setLangMenuOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B111C] border border-[#222E42] text-xs text-[#E2E8F0] hover:border-[#14B8A6]/60 transition-colors cursor-pointer"
            aria-label={t.app.uiLanguageLabel}
            aria-expanded={langMenuOpen}
            title={t.app.uiLanguageLabel}
          >
            <GlobeIcon size={13} className="text-[#14B8A6]" />
            <span className="font-semibold">{currentLangMeta.shortTag}</span>
            <span className="hidden lg:inline text-[#94A3B8] text-[11px]">{currentLangMeta.nativeLabel}</span>
            <ChevronDownIcon size={12} className="text-[#64748B]" />
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-[#101724] border border-[#32435E] rounded-xl shadow-2xl p-2 z-50 space-y-1">
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#64748B] border-b border-[#222E42]">
                {t.app.uiLanguageLabel} (India)
              </div>
              {UI_LANGUAGE_REGISTRY.map((lang) => {
                const isSelected = uiLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    disabled={!lang.isAvailable}
                    onClick={() => {
                      if (lang.isAvailable) {
                        setUiLanguage(lang.code as UiLanguage);
                        setLangMenuOpen(false);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#14B8A6]/20 text-[#2DD4BF] border border-[#14B8A6]/40 font-semibold cursor-pointer'
                        : lang.isAvailable
                          ? 'text-[#E2E8F0] hover:bg-[#161F30] cursor-pointer'
                          : 'text-[#64748B] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[10px] px-1 py-0.5 rounded bg-[#0B111C] border border-[#222E42]">
                        {lang.shortTag}
                      </span>
                      <span>{lang.nativeLabel}</span>
                      <span className="text-[11px] text-[#94A3B8]">({lang.englishName})</span>
                    </span>
                    {!lang.isAvailable && (
                      <span className="text-[9px] font-mono text-[#64748B]">EXT</span>
                    )}
                  </button>
                );
              })}

              <div className="px-2 py-1 mt-1 text-[10px] font-mono uppercase tracking-wider text-[#64748B] border-b border-t border-[#222E42]">
                {t.live.spokenLanguage}
              </div>
              {SPOKEN_LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setSpokenLanguage(lang.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    spokenLanguage === lang.code
                      ? 'bg-[#14B8A6]/20 text-[#2DD4BF] border border-[#14B8A6]/40 font-semibold'
                      : 'text-[#E2E8F0] hover:bg-[#161F30] border border-transparent'
                  }`}
                >
                  {lang.label}
                </button>
              ))}

              <div className="px-2 py-1 mt-1 text-[10px] font-mono uppercase tracking-wider text-[#64748B] border-b border-t border-[#222E42]">
                {t.live.viewerTranscriptLanguage}
              </div>
              {TRANSCRIPT_LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setTranscriptLanguage(lang.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    transcriptLanguage === lang.code
                      ? 'bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/40 font-semibold'
                      : 'text-[#E2E8F0] hover:bg-[#161F30] border border-transparent'
                  }`}
                >
                  {lang.label} — {lang.bcp47}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search / Command Bar */}
        <button
          onClick={() => setIsCommandBarOpen(true)}
          className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B111C] border border-[#222E42] text-xs text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#32435E] transition-colors cursor-pointer"
          title={`${t.app.searchNewsroom} (Ctrl+K)`}
        >
          <SearchIcon size={13} className="text-[#14B8A6]" />
          <span className="hidden lg:inline">{t.app.searchNewsroom}</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[10px] bg-[#161F30] border border-[#222E42] rounded text-[#94A3B8] font-mono">
            <CommandIcon size={10} />K
          </kbd>
        </button>

        {/* Backend Connection Status Badge (Honest State) */}
        {connectionStatus === 'connected' ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B981]/15 border border-[#10B981]/35 text-xs text-[#34D399] font-medium font-mono">
            <StatusDot status="approved" size="sm" pulse />
            <span className="hidden sm:inline">{t.app.apiLive}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <div
              className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#0B111C] border border-[#222E42] text-xs text-[#94A3B8] font-mono"
              title={t.app.apiOfflineHint}
            >
              <StatusDot status="disconnected" size="sm" pulse={false} />
              <span className="hidden sm:inline">{t.app.apiStandby}</span>
            </div>
            <button
              onClick={onRefreshConnection}
              disabled={isCheckingStatus}
              title={t.app.probeApi}
              aria-label={t.app.probeApi}
              className="p-1.5 rounded-md bg-[#0B111C] border border-[#222E42] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#32435E] cursor-pointer"
            >
              <RefreshCwIcon size={12} className={isCheckingStatus ? 'animate-spin' : ''} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
