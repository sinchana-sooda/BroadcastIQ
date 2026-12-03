import React, { useState, useMemo } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { STORY_CONTEXT_RECORDS } from '../../data/demoFeeds.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { Card } from '../common/Card.tsx';
import { Badge } from '../common/Badge.tsx';
import { Button } from '../common/Button.tsx';
import {
  ClockIcon,
  TvIcon,
  PlayIcon,
  PauseIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
  ArrowLeftIcon,
  RadioIcon,
  MapPinIcon,
  DatabaseIcon,
  LayersIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

type StoryStatus = 'ACTIVE' | 'INTERRUPTED' | 'RESUMED';

export const StoryContextView: React.FC<ModuleViewProps> = () => {
  const {
    activeStoryId,
    setActiveStoryId,
    liveEvents,
    fieldDispatches,
    sendDispatchToDisplayStudio,
    jumpToBroadcastMoment,
    setActiveModuleId,
  } = useBroadcastStore();
  const { t } = useI18n();

  const [statusOverrides, setStatusOverrides] = useState<Record<string, StoryStatus>>({});
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('');
  const [playingQuoteId, setPlayingQuoteId] = useState<string | null>(null);

  const activeStory =
    STORY_CONTEXT_RECORDS[activeStoryId] || STORY_CONTEXT_RECORDS['story-transit'];
  const currentStatus = statusOverrides[activeStory.id] || activeStory.status;

  const linkedEvents = useMemo(
    () =>
      liveEvents.filter(
        (ev) => ev.storyId === activeStory.id || ev.presetId === activeStory.presetId
      ),
    [liveEvents, activeStory.id, activeStory.presetId]
  );

  const linkedDispatches = useMemo(
    () => fieldDispatches.filter((d) => d.storyId === activeStory.id),
    [fieldDispatches, activeStory.id]
  );

  const handleToggleQuoteAudio = (
    quoteId: string,
    text: string,
    language: 'en-IN' | 'hi-IN' | 'kn-IN'
  ) => {
    if (playingQuoteId === quoteId) {
      broadcastAudioEngine.stopSpeech();
      setPlayingQuoteId(null);
    } else {
      setPlayingQuoteId(quoteId);
      broadcastAudioEngine.speakSegment(text, 'reporter', language, () => {
        setPlayingQuoteId((prev) => (prev === quoteId ? null : prev));
      });
    }
  };

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto font-sans">
      {/* Story Masthead Card */}
      <div className="p-4 sm:p-5 bg-[#101724] border border-[#222E42] rounded-xl space-y-3 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-[#94A3B8]">{t.story.selectDossier}:</span>
              <select
                aria-label={t.story.selectDossier}
                value={activeStory.id}
                onChange={(e) => {
                  setActiveStoryId(e.target.value);
                  setSelectedSegmentId('');
                }}
                className="bg-[#0B111C] text-xs font-semibold text-[#14B8A6] border border-[#222E42] rounded-lg px-2.5 py-1.5 outline-none cursor-pointer focus:border-[#14B8A6]"
              >
                {Object.values(STORY_CONTEXT_RECORDS).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.headline}
                  </option>
                ))}
              </select>
              <Badge variant="saffron" size="sm">
                {t.story.demoContextTag}
              </Badge>
            </div>

            <h1 className="text-lg sm:text-xl font-serif font-bold text-[#F8FAFC] tracking-tight">
              {activeStory.headline}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                jumpToBroadcastMoment(activeStory.presetId, activeStory.originTimeSeconds)
              }
              icon={<ArrowLeftIcon size={13} />}
            >
              {t.story.returnToBroadcast}
            </Button>

            {/* Lifecycle Status Switcher */}
            <div className="flex items-center gap-1 p-1 bg-[#0B111C] rounded-lg border border-[#222E42]">
              {(['ACTIVE', 'INTERRUPTED', 'RESUMED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusOverrides((prev) => ({ ...prev, [activeStory.id]: st }))}
                  className={`text-[11px] px-2.5 py-1 rounded font-mono font-semibold transition-all cursor-pointer ${
                    currentStatus === st
                      ? st === 'ACTIVE'
                        ? 'bg-[#14B8A6] text-[#090E17]'
                        : st === 'INTERRUPTED'
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-[#F59E0B] text-[#090E17]'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {st === 'ACTIVE'
                    ? t.story.statusActive
                    : st === 'INTERRUPTED'
                      ? t.story.statusInterrupted
                      : t.story.statusResumed}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="flex flex-wrap items-center gap-4 pt-2.5 border-t border-[#222E42] text-xs text-[#94A3B8]">
          <div className="flex items-center gap-1.5 font-mono">
            <ClockIcon size={13} className="text-[#14B8A6]" />
            <span>{t.story.totalAirtime}:</span>
            <span className="font-semibold text-[#F8FAFC]">{activeStory.totalAirtime}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <span>{t.story.interruptionDuration}:</span>
            <span
              className={`font-semibold ${
                activeStory.interruptionDuration !== 'None' ? 'text-[#EF4444]' : 'text-[#10B981]'
              }`}
            >
              {activeStory.interruptionDuration === 'None'
                ? '—'
                : activeStory.interruptionDuration}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span>{t.story.personnel}:</span>
            <span className="text-[#E2E8F0] font-medium">{activeStory.personnel.join(' • ')}</span>
          </div>
        </div>
      </div>

      {/* Visual Story Progression & Interruption Timeline */}
      <Card title={t.story.visualTimeline} subtitle={t.story.subtitle}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {activeStory.timelineSegments.map((seg, idx) => {
            const isSelected =
              selectedSegmentId === seg.id ||
              (!selectedSegmentId && idx === activeStory.timelineSegments.length - 1);
            const isInterruption = seg.type === 'interruption';
            const isResumption = seg.type === 'resumption';

            return (
              <div
                key={seg.id}
                onClick={() => setSelectedSegmentId(seg.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? isInterruption
                      ? 'bg-[#DC2626]/10 border-[#DC2626] ring-1 ring-[#DC2626]/40'
                      : 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/40'
                    : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                }`}
              >
                <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#222E42]">
                  <span className="font-mono text-[11px] font-bold text-[#94A3B8]">
                    {t.story.phaseLabel} 0{idx + 1}
                  </span>
                  <Badge
                    variant={
                      isInterruption ? 'alert' : isResumption ? 'approved' : 'neutral'
                    }
                    size="sm"
                  >
                    {seg.type.toUpperCase()}
                  </Badge>
                </div>

                <h4 className="font-semibold text-sm text-[#F8FAFC]">{seg.label}</h4>
                <span className="font-mono text-xs text-[#22D3EE] block mt-0.5">
                  {seg.timeRange}
                </span>
                <p className="text-xs text-[#CBD5E1] mt-2 leading-relaxed">{seg.summary}</p>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    jumpToBroadcastMoment(activeStory.presetId, seg.seekSeconds);
                  }}
                  className="mt-2.5 text-[11px] font-mono text-[#14B8A6] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RadioIcon size={11} />
                  <span>
                    {t.live.jumpToMoment} @ {seg.seekSeconds}s →
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Related Stories & Historical Context Linking */}
      <Card
        title={t.story.relatedContextTitle}
        subtitle={t.story.relatedContextSubtitle}
        badge={<Badge variant="outline" size="sm">{t.story.relatedDossiers}</Badge>}
      >
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 space-y-1.5">
            <div className="flex items-center gap-2 text-[#FBBF24]">
              <ClockIcon size={15} />
              <span className="font-semibold uppercase text-[11px] font-mono">
                {t.story.historicalContext}
              </span>
            </div>
            <p className="text-[#F8FAFC] leading-relaxed text-[13px]">
              {activeStory.historicalContext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeStory.relatedStories.map((relation) => {
              const related = STORY_CONTEXT_RECORDS[relation.storyId];
              if (!related) return null;
              return (
                <div
                  key={relation.storyId}
                  className="p-3.5 rounded-xl bg-[#0B111C] border border-[#222E42] space-y-2.5 hover:border-[#32435E] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-sm text-[#F8FAFC] leading-snug">
                      {related.headline}
                    </h4>
                    <Badge
                      variant={
                        related.status === 'INTERRUPTED'
                          ? 'alert'
                          : related.status === 'RESUMED'
                            ? 'saffron'
                            : 'teal'
                      }
                      size="sm"
                    >
                      {related.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-[#CBD5E1] leading-relaxed">{relation.relation}</p>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono text-[#64748B]">
                      {t.story.linkedEntities}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {relation.sharedEntities.map((ent) => (
                        <span
                          key={ent}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#101724] border border-[#222E42] text-[#2DD4BF]"
                        >
                          {ent}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#222E42]">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActiveStoryId(related.id);
                        setSelectedSegmentId('');
                      }}
                      icon={<LayersIcon size={12} />}
                    >
                      {t.story.openDossier}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveModuleId('broadcast-memory')}
                      icon={<DatabaseIcon size={12} />}
                      className="text-[#22D3EE]"
                    >
                      {t.story.openInArchive}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Main Content Grid: Continuity + Entities (7 cols) | Soundbites + Live Links (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Card title={t.story.narrativeDelta} subtitle={activeStory.channels.join(' • ')}>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#0B111C] border border-[#222E42] space-y-1.5">
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <CheckCircle2Icon size={15} />
                  <span className="font-semibold uppercase text-[11px] font-mono">
                    {t.story.beforeInterruption}
                  </span>
                </div>
                <p className="text-[#E2E8F0] leading-relaxed text-[13px]">
                  {activeStory.narrativeBefore}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 space-y-1.5">
                <div className="flex items-center gap-2 text-[#FBBF24]">
                  <AlertTriangleIcon size={15} />
                  <span className="font-semibold uppercase text-[11px] font-mono">
                    {t.story.duringInterruption}
                  </span>
                </div>
                <p className="text-[#F8FAFC] leading-relaxed text-[13px] font-medium">
                  {activeStory.newInfoReceived}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#14B8A6]/10 border border-[#14B8A6]/35 space-y-1.5">
                <div className="flex items-center gap-2 text-[#2DD4BF]">
                  <CheckCircle2Icon size={15} />
                  <span className="font-semibold uppercase text-[11px] font-mono">
                    {t.story.resumptionSynthesis}
                  </span>
                </div>
                <p className="text-[#F8FAFC] leading-relaxed text-[13px]">
                  {activeStory.narrativeResumption}
                </p>
              </div>
            </div>
          </Card>

          {/* Key Entities + Linked Field Dispatches */}
          <Card title={t.story.extractedEntities} subtitle={`${activeStory.entities.length} ${t.story.indexedCount}`}>
            <div className="flex flex-wrap gap-2">
              {activeStory.entities.map((ent, i) => (
                <div
                  key={i}
                  className="px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#222E42] text-xs font-mono flex items-center gap-2"
                >
                  <span className="text-[#F59E0B] font-semibold">{ent.type}</span>
                  <span className="text-[#F8FAFC]">{ent.text}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Verified Soundbites */}
          <Card
            title={t.story.verifiedSoundbites}
            subtitle={`${activeStory.quotes.length} ${t.story.clipsCount}`}
          >
            <div className="space-y-3 text-xs">
              {activeStory.quotes.map((quote) => {
                const isPlaying = playingQuoteId === quote.id;
                return (
                  <div
                    key={quote.id}
                    className="p-3.5 rounded-xl bg-[#0B111C] border border-[#222E42] space-y-2 hover:border-[#32435E] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#F8FAFC] truncate">
                          {quote.speaker}
                        </span>
                        <span className="text-[#94A3B8] text-[11px] truncate">({quote.role})</span>
                      </div>
                      <span className="font-mono text-[#64748B] text-[11px] shrink-0">
                        {quote.timestamp}
                      </span>
                    </div>

                    <p className="text-[#F8FAFC] leading-relaxed text-[13px] select-text">
                      "{quote.text}"
                    </p>

                    {quote.englishTranslation && (
                      <p className="text-[11px] text-[#94A3B8] border-l-2 border-[#14B8A6] pl-2">
                        [{t.live.asrTranslationBadge}] {quote.englishTranslation}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222E42]">
                      <button
                        onClick={() =>
                          handleToggleQuoteAudio(quote.id, quote.text, quote.language)
                        }
                        className="flex items-center gap-1.5 text-xs text-[#14B8A6] hover:text-[#2DD4BF] px-2.5 py-1 rounded bg-[#101724] border border-[#222E42] cursor-pointer"
                      >
                        {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                        <span className="font-mono text-[11px] font-semibold">
                          {isPlaying ? t.live.pause : `${quote.audioDuration} ${t.live.play}`}
                        </span>
                      </button>

                      <button
                        onClick={() =>
                          sendDispatchToDisplayStudio(
                            {
                              id: `quote-${quote.id}`,
                              reporterId: 'rep-quote',
                              reporterName: quote.speaker,
                              location: quote.role,
                              timestamp: quote.timestamp,
                              storyId: activeStory.id,
                              storyTag: activeStory.headline.slice(0, 34),
                              summary: quote.text.slice(0, 60),
                              textUpdate: quote.englishTranslation || quote.text,
                              status: 'active',
                              isSimulated: true,
                            },
                            'lower-third',
                            true
                          )
                        }
                        className="text-xs text-[#CBD5E1] hover:text-[#14B8A6] flex items-center gap-1 cursor-pointer"
                      >
                        <TvIcon size={12} />
                        <span>{t.story.sendToDisplayStudio}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Session Events + Linked Field Updates */}
          <Card
            title={t.story.linkedLiveEvents}
            subtitle={`${linkedEvents.length} ${t.story.eventsCount} • ${linkedDispatches.length} ${t.story.dispatchesCount}`}
          >
            <div className="space-y-2.5 text-xs">
              {linkedEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-lg bg-[#0B111C] border border-[#222E42] flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-[#F8FAFC] block">{ev.title}</span>
                    <span className="text-[11px] text-[#94A3B8] block">{ev.description}</span>
                  </div>
                  {typeof ev.timeSeconds === 'number' && (
                    <button
                      onClick={() => jumpToBroadcastMoment(activeStory.presetId, ev.timeSeconds!)}
                      className="text-[11px] font-mono text-[#22D3EE] hover:underline shrink-0 cursor-pointer"
                    >
                      {ev.timeSeconds}s →
                    </button>
                  )}
                </div>
              ))}

              {linkedDispatches.map((disp) => (
                <div
                  key={disp.id}
                  className="p-2.5 rounded-lg bg-[#161F30] border border-[#222E42] flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#F59E0B] font-semibold">
                      <MapPinIcon size={11} />
                      <span>{disp.reporterName}</span>
                    </div>
                    <p className="text-[#CBD5E1]">{disp.summary}</p>
                  </div>
                  <button
                    onClick={() => setActiveModuleId('field-connect')}
                    className="text-[11px] text-[#14B8A6] hover:underline shrink-0 cursor-pointer"
                  >
                    {t.story.fieldLink} →
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
