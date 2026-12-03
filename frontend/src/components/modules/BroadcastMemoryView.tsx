import React, { useState, useMemo } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import {
  DatabaseIcon,
  SearchIcon,
  PlayIcon,
  PauseIcon,
  FilterIcon,
  UserIcon,
  CopyIcon,
  LayersIcon,
  RadioIcon,
  TvIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const BroadcastMemoryView: React.FC<ModuleViewProps> = () => {
  const {
    memoryRecords,
    jumpToBroadcastMoment,
    setActiveStoryId,
    setActiveModuleId,
    sendDispatchToDisplayStudio,
    showToast,
  } = useBroadcastStore();
  const { t } = useI18n();

  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<
    'ALL' | 'SESSION' | 'QUOTE' | 'OCR' | 'BREAKING'
  >('ALL');
  const [speakerFilter, setSpeakerFilter] = useState('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState<'ALL' | '24H' | '7D'>('ALL');
  const [playingSnippetId, setPlayingSnippetId] = useState<string | null>(null);

  const sampleInquiries = [
    '₹15,611 Crore',
    'ನಮ್ಮ ಮೆಟ್ರೋ',
    'लोकसभा',
    'Bellandur',
    'Repo Rate 6.50%',
  ];

  const uniqueSpeakers = useMemo(() => {
    const names = new Set(memoryRecords.map((r) => r.speaker));
    return Array.from(names);
  }, [memoryRecords]);

  const matchingEvidence = useMemo(() => {
    return memoryRecords.filter((snippet) => {
      if (quickFilter === 'SESSION' && snippet.type !== 'session') return false;
      if (quickFilter === 'QUOTE' && snippet.type !== 'quote') return false;
      if (quickFilter === 'OCR' && snippet.type !== 'ocr') return false;
      if (quickFilter === 'BREAKING' && snippet.type !== 'breaking') return false;

      if (speakerFilter !== 'ALL' && snippet.speaker !== speakerFilter) return false;

      if (dateRangeFilter === '24H' && snippet.daysAgo > 1) return false;
      if (dateRangeFilter === '7D' && snippet.daysAgo > 7) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        snippet.text.toLowerCase().includes(q) ||
        (snippet.englishTranslation?.toLowerCase().includes(q) ?? false) ||
        snippet.speaker.toLowerCase().includes(q) ||
        snippet.channel.toLowerCase().includes(q) ||
        snippet.transcriptRef.toLowerCase().includes(q) ||
        snippet.highlightWords.some((hw) => hw.toLowerCase().includes(q))
      );
    });
  }, [memoryRecords, quickFilter, speakerFilter, dateRangeFilter, searchQuery]);

  const handleTogglePlaySnippet = (
    id: string,
    text: string,
    language: 'en-IN' | 'hi-IN' | 'kn-IN'
  ) => {
    if (playingSnippetId === id) {
      broadcastAudioEngine.stopSpeech();
      setPlayingSnippetId(null);
    } else {
      setPlayingSnippetId(id);
      broadcastAudioEngine.speakSegment(text, 'reporter', language, () => {
        setPlayingSnippetId((prev) => (prev === id ? null : prev));
      });
    }
  };

  const renderHighlightedText = (text: string, highlightWords: string[]) => {
    const terms = [...highlightWords, ...(searchQuery.trim() ? [searchQuery.trim()] : [])].filter(
      Boolean
    );
    if (terms.length === 0) return text;

    const escaped = terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

    return parts.map((part, i) => {
      const matched = terms.some((term) => term.toLowerCase() === part.toLowerCase());
      return matched ? (
        <mark key={i} className="bg-[#14B8A6]/25 text-[#2DD4BF] font-semibold px-0.5 rounded">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      );
    });
  };

  // Compute speaker frequency from live memoryRecords
  const speakerCounts = useMemo(() => {
    const map = new Map<string, { count: number; role: string }>();
    memoryRecords.forEach((r) => {
      const existing = map.get(r.speaker);
      if (existing) existing.count += 1;
      else map.set(r.speaker, { count: 1, role: r.speakerRole });
    });
    return Array.from(map.entries())
      .map(([name, info]) => ({ name, ...info }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [memoryRecords]);

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto">
      {/* Search Masthead */}
      <div className="p-4 bg-[#101724] border border-[#222E42] rounded-xl space-y-3 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#222E42]">
          <div className="flex items-center gap-2.5">
            <DatabaseIcon size={18} className="text-[#14B8A6]" />
            <div>
              <h1 className="text-base font-semibold text-[#F8FAFC] tracking-tight">
                {t.memory.title}
              </h1>
              <p className="text-xs text-[#94A3B8]">{t.memory.subtitle}</p>
            </div>
          </div>
          <Badge variant="approved" size="sm">
            {t.memory.groundedProof}
          </Badge>
        </div>

        {/* Search Bar */}
        <div className="flex flex-wrap gap-2">
          <div className="flex-1 min-w-[240px]">
            <Input
              placeholder={t.memory.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<SearchIcon size={15} />}
            />
          </div>
          {(searchQuery || quickFilter !== 'ALL' || speakerFilter !== 'ALL' || dateRangeFilter !== 'ALL') && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setSearchQuery('');
                setQuickFilter('ALL');
                setSpeakerFilter('ALL');
                setDateRangeFilter('ALL');
              }}
            >
              {t.memory.clearSearchBtn}
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: t.memory.allEvidence },
                { id: 'SESSION', label: t.memory.sessionCapturedFilter },
                { id: 'QUOTE', label: t.memory.spokenQuotes },
                { id: 'OCR', label: t.memory.onScreenOcr },
                { id: 'BREAKING', label: t.memory.breakingAlerts },
              ] as const
            ).map((filter) => (
              <button
                key={filter.id}
                onClick={() => setQuickFilter(filter.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  quickFilter === filter.id
                    ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                    : 'bg-[#0B111C] text-[#94A3B8] border border-[#222E42] hover:text-white'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <FilterIcon size={12} className="text-[#64748B]" />
              <select
                aria-label={t.app.filterBySpeaker}
                value={speakerFilter}
                onChange={(e) => setSpeakerFilter(e.target.value)}
                className="bg-[#0B111C] text-xs text-[#F8FAFC] border border-[#222E42] rounded px-2 py-1 outline-none cursor-pointer"
              >
                <option value="ALL">{t.memory.allSpeakers}</option>
                {uniqueSpeakers.map((spk) => (
                  <option key={spk} value={spk}>
                    {spk}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label={t.app.filterByDate}
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value as 'ALL' | '24H' | '7D')}
              className="bg-[#0B111C] text-xs text-[#F8FAFC] border border-[#222E42] rounded px-2 py-1 outline-none cursor-pointer"
            >
              <option value="ALL">{t.memory.fullCorpus}</option>
              <option value="24H">{t.memory.past24Hours}</option>
              <option value="7D">{t.memory.past7Days}</option>
            </select>
          </div>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#222E42]">
          <span className="text-[11px] text-[#64748B]">{t.memory.commonInquiries}</span>
          {sampleInquiries.map((inq, idx) => (
            <button
              key={idx}
              onClick={() => setSearchQuery(inq)}
              className="text-[11px] text-[#CBD5E1] hover:text-[#14B8A6] bg-[#0B111C] border border-[#222E42] hover:border-[#14B8A6]/50 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
            >
              "{inq}"
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Column Archive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          <Card
            title={t.memory.evidenceMatches}
            subtitle={`${matchingEvidence.length} ${t.memory.recordsCount}`}
            badge={<Badge variant="teal" size="sm">{t.memory.groundedProof}</Badge>}
          >
            <div className="space-y-3 select-text">
              {matchingEvidence.length > 0 ? (
                matchingEvidence.map((snippet) => {
                  const isPlaying = playingSnippetId === snippet.id;

                  return (
                    <div
                      key={snippet.id}
                      className="p-3.5 rounded-xl bg-[#0B111C] border border-[#222E42] space-y-2 hover:border-[#32435E] transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#222E42]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#F8FAFC]">
                            {snippet.speaker}
                          </span>
                          <span className="text-xs text-[#94A3B8]">({snippet.speakerRole})</span>
                          <Badge variant="teal" size="sm">
                            {snippet.channel}
                          </Badge>
                          {snippet.type === 'session' && (
                            <Badge variant="saffron" size="sm">
                              {t.memory.sessionCaptureBadge}
                            </Badge>
                          )}
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#101724] border border-[#222E42] text-[#94A3B8]">
                            {snippet.language}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#64748B]">
                          <span>{snippet.date}</span>
                          <span>•</span>
                          <span className="text-[#E2E8F0]">{snippet.timestamp}</span>
                        </div>
                      </div>

                      <p className="text-sm text-[#F8FAFC] leading-relaxed">
                        "{renderHighlightedText(snippet.text, snippet.highlightWords)}"
                      </p>

                      {snippet.englishTranslation && (
                        <div className="px-2.5 py-1.5 rounded bg-[#101724] border-l-2 border-[#14B8A6] text-xs text-[#94A3B8]">
                          <span className="font-mono text-[10px] text-[#14B8A6] font-semibold mr-2">
                            [{t.live.asrTranslationBadge}]
                          </span>
                          <span>{snippet.englishTranslation}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222E42] text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleTogglePlaySnippet(snippet.id, snippet.text, snippet.language)
                            }
                            className="flex items-center gap-1.5 text-xs text-[#14B8A6] hover:text-[#2DD4BF] px-2.5 py-1 rounded bg-[#101724] border border-[#222E42] cursor-pointer"
                          >
                            {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                            <span className="font-mono text-[11px]">{snippet.audioDuration}</span>
                          </button>

                          <span className="text-[11px] font-mono text-[#64748B]">
                            Ref: {snippet.transcriptRef}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() =>
                              jumpToBroadcastMoment(snippet.presetId, snippet.seekSeconds)
                            }
                            className="text-[11px] text-[#22D3EE] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <RadioIcon size={11} />
                            <span>{t.memory.openInLive}</span>
                          </button>

                          <button
                            onClick={() => {
                              setActiveStoryId(snippet.storyId);
                              setActiveModuleId('story-context');
                            }}
                            className="text-[11px] text-[#14B8A6] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <LayersIcon size={11} />
                            <span>{t.memory.openInStory}</span>
                          </button>

                          <button
                            onClick={() =>
                              sendDispatchToDisplayStudio(
                                {
                                  id: `mem-gfx-${snippet.id}`,
                                  reporterId: 'rep-mem',
                                  reporterName: snippet.speaker,
                                  location: snippet.channel,
                                  timestamp: snippet.timestamp,
                                  storyId: snippet.storyId,
                                  storyTag: snippet.transcriptRef,
                                  summary: snippet.text.slice(0, 60),
                                  textUpdate: snippet.englishTranslation || snippet.text,
                                  status: snippet.type === 'breaking' ? 'critical' : 'active',
                                },
                                'lower-third',
                                true
                              )
                            }
                            className="text-[11px] text-[#CBD5E1] hover:text-white flex items-center gap-1 cursor-pointer"
                          >
                            <TvIcon size={11} />
                            <span>{t.memory.sendToGraphic}</span>
                          </button>

                          <button
                            onClick={() => {
                              void navigator.clipboard.writeText(
                                `[${snippet.timestamp}] ${snippet.speaker}: "${snippet.text}" (${snippet.transcriptRef})`
                              );
                              showToast(t.memory.toastCitationCopied);
                            }}
                            className="text-[11px] text-[#94A3B8] hover:text-white flex items-center gap-1 cursor-pointer"
                          >
                            <CopyIcon size={11} />
                            <span>{t.memory.copyCitation}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="min-h-[240px] bg-[#0B111C] border border-[#222E42] rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <DatabaseIcon size={28} className="text-[#64748B]" />
                  <h4 className="text-sm font-semibold text-[#F8FAFC]">{t.memory.noResultsTitle}</h4>
                  <p className="text-xs text-[#94A3B8] max-w-md leading-relaxed">
                    {t.memory.noResultsDesc}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setQuickFilter('ALL');
                      setSpeakerFilter('ALL');
                      setDateRangeFilter('ALL');
                    }}
                  >
                    {t.memory.clearSearchBtn}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Context Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card title={t.memory.topSpeakers} subtitle={`${speakerCounts.length} ${t.memory.speakersCount}`}>
            <div className="space-y-2 text-xs">
              {speakerCounts.map((spk, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    setSpeakerFilter((prev) => (prev === spk.name ? 'ALL' : spk.name))
                  }
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    speakerFilter === spk.name
                      ? 'bg-[#161F30] border-[#14B8A6]'
                      : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <UserIcon size={13} className="text-[#14B8A6] shrink-0" />
                    <span className="font-semibold text-[#F8FAFC] truncate">{spk.name}</span>
                    <span className="text-[#64748B] text-[10px] truncate">({spk.role})</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#22D3EE] font-medium shrink-0">
                    {spk.count}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card title={t.memory.correlatedEntities} subtitle={t.app.clickToSearch}>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Vidhana Soudha',
                '₹15,611 Crore',
                'Namma Metro',
                'ನಮ್ಮ ಮೆಟ್ರೋ',
                'लोकसभा',
                'RBI',
                'Bellandur',
                'BBMP',
                'Sensex',
              ].map((ent, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchQuery(ent)}
                  className="text-xs px-2.5 py-1 rounded-md bg-[#0B111C] hover:bg-[#161F30] border border-[#222E42] hover:border-[#14B8A6]/50 text-[#CBD5E1] hover:text-[#14B8A6] transition-colors cursor-pointer"
                >
                  {ent}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
