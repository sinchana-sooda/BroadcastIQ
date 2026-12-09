import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import type { ModuleId } from '../../types/modules.ts';
import { useBroadcastStore, type GraphicAsset } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { DEMO_FEEDS, STORY_CONTEXT_RECORDS, type DemoSegment } from '../../data/demoFeeds.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  BROADCAST_ASR_LANGUAGES,
  TRANSCRIPT_LANGUAGE_OPTIONS,
  type BroadcastAsrLanguage,
} from '../../i18n/types.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { ConfirmDialog } from '../common/ConfirmDialog.tsx';
import { BroadcastGraphicPreview } from '../common/BroadcastGraphicPreview.tsx';
import {
  RadioIcon,
  PlayIcon,
  PauseIcon,
  Volume2Icon,
  VolumeXIcon,
  SearchIcon,
  UploadIcon,
  SparklesIcon,
  RefreshCwIcon,
  TvIcon,
  LayersIcon,
  MapPinIcon,
  DatabaseIcon,
  MicIcon,
  MicOffIcon,
  CopyIcon,
  ExternalLinkIcon,
  RotateCcwIcon,
  XIcon,
  ClockIcon,
} from '../icons/Icons.tsx';

export interface UnifiedCommandDeskProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
  onSelectModule: (id: ModuleId) => void;
}

export const UnifiedCommandDesk: React.FC<UnifiedCommandDeskProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
  onSelectModule,
}) => {
  const {
    currentFeed,
    activePresetId,
    isDemoAudioLoaded,
    isPlaying,
    isMuted,
    volume,
    playbackTime,
    feedDuration,
    playbackSpeed,
    isSpeechSynthEnabled,
    setIsSpeechSynthEnabled,
    customAudioFileName,
    mediaTranscriptSegments,
    isTranscribingMedia,
    mediaTranscriptionError,
    isTranslatingMedia,
    mediaTranslationError,
    isMicIngestActive,
    interimSpeechText,
    micStatusError,
    activeTranscriptSegments,
    currentSegment,
    selectPresetFeed,
    resetSession,
    togglePlay,
    seekTo,
    toggleMute,
    setVolumeLevel,
    setPlaybackSpeedLevel,
    ingestCustomAudioFile,
    transcribeUploadedMedia,
    translateUploadedMediaTranscript,
    toggleMicrophoneStream,
    jumpToBroadcastMoment,
    liveEvents,
    openStoryContextForPreset,
    fieldDispatches,
    pushDispatchToLive,
    sendDispatchToDisplayStudio,
    graphicAssets,
    approveAssetForAir,
    takeAssetOnAir,
    requestAssetRevision,
    rejectAsset,
    memoryRecords,
    pendingApprovalsCount,
    showToast,
  } = useBroadcastStore();

  const { t, asrLanguage, setAsrLanguage, transcriptLanguage, isSpeechRecognitionSupported } =
    useI18n();

  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [rejectConfirmId, setRejectConfirmId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityFilter, setSelectedEntityFilter] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showTranslations, setShowTranslations] = useState(true);

  const [selectedReporterId, setSelectedReporterId] = useState<string>('rep-rohan');
  const [mapScope, setMapScope] = useState<'bengaluru' | 'national'>('bengaluru');
  const [selectedGraphicIndex, setSelectedGraphicIndex] = useState<number>(0);
  const [showSafeAreas, setShowSafeAreas] = useState<boolean>(true);
  const [memorySearchQuery, setMemorySearchQuery] = useState('');

  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);
  const dispatchSeqRef = useRef<number>(300);

  // Waveform Canvas Visualizer
  useEffect(() => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const freqData = new Uint8Array(64);
    let syntheticPhase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const barCount = 34;
      const barWidth = width / barCount - 2;

      if (isDemoAudioLoaded && (isPlaying || isMicIngestActive)) {
        broadcastAudioEngine.getFrequencyData(
          freqData as unknown as Uint8Array<ArrayBuffer>,
          isMicIngestActive
        );
      }

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 2);
        let normalizedAmp = 0.08;

        if (isDemoAudioLoaded && (isPlaying || isMicIngestActive)) {
          const rawFreq = freqData[i % freqData.length] || 0;
          if (rawFreq > 5) {
            normalizedAmp = Math.min(1.0, (rawFreq / 255) * 1.6 + 0.14);
          } else {
            const speechPulse = currentSegment || isMicIngestActive ? 0.65 : 0.22;
            normalizedAmp =
              Math.abs(Math.sin(syntheticPhase + i * 0.34)) * speechPulse + 0.1;
          }
        }

        const barHeight = Math.max(4, normalizedAmp * height);
        const y = (height - barHeight) / 2;

        if (isMicIngestActive) {
          ctx.fillStyle = '#EF4444';
        } else if (isPlaying && isDemoAudioLoaded) {
          ctx.fillStyle = '#14B8A6';
        } else {
          ctx.fillStyle = '#222E42';
        }

        ctx.fillRect(x, y, barWidth, barHeight);
      }

      syntheticPhase += 0.09;
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, isDemoAudioLoaded, isMicIngestActive, currentSegment]);

  // Auto-scroll transcript container
  useEffect(() => {
    if (autoScroll && transcriptScrollRef.current && currentSegment) {
      const activeEl = transcriptScrollRef.current.querySelector(
        `[data-segment-id="${currentSegment.id}"]`
      );
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [autoScroll, currentSegment]);

  // Close Preset modal on Escape
  useEffect(() => {
    if (!isPresetModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPresetModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPresetModalOpen]);

  const formatTimecode = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = Math.floor(seconds % 60)
      .toString()
      .padStart(2, '0');
    const frames = Math.floor((seconds * 25) % 25)
      .toString()
      .padStart(2, '0');
    return `00:${mins}:${secs}:${frames}`;
  };

  const selectedViewerLanguage =
    TRANSCRIPT_LANGUAGE_OPTIONS.find((l) => l.code === transcriptLanguage) ||
    TRANSCRIPT_LANGUAGE_OPTIONS[0];

  const filteredTranscriptSegments = useMemo(() => {
    return activeTranscriptSegments.filter((seg) => {
      if (
        selectedEntityFilter &&
        !seg.entities.some((e) => e.text.toLowerCase() === selectedEntityFilter.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText = seg.text.toLowerCase().includes(q);
        const matchesTranslated = seg.viewerTranslation?.toLowerCase().includes(q) ?? false;
        const matchesDemoTranslation =
          seg.englishTranslation?.toLowerCase().includes(q) ?? false;
        const matchesSpeaker = seg.speaker.toLowerCase().includes(q);
        const matchesKeyword = seg.keywords.some((k) => k.toLowerCase().includes(q));
        if (
          !matchesText &&
          !matchesTranslated &&
          !matchesDemoTranslation &&
          !matchesSpeaker &&
          !matchesKeyword
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activeTranscriptSegments, selectedEntityFilter, searchQuery]);

  const linkedStory =
    STORY_CONTEXT_RECORDS[currentFeed.storyId] || STORY_CONTEXT_RECORDS['story-transit'];

  const handleSendSegmentToGraphic = (seg: DemoSegment) => {
    sendDispatchToDisplayStudio(
      {
        id: `disp-${seg.id}-${dispatchSeqRef.current++}`,
        reporterId: 'rep-live',
        reporterName: seg.speaker,
        location: currentFeed.channel.split(':')[0],
        timestamp: seg.timestamp,
        storyId: currentFeed.storyId,
        storyTag: currentFeed.shortName,
        summary: seg.text.slice(0, 65),
        textUpdate: seg.viewerTranslation || seg.englishTranslation || seg.text,
        status: 'active',
        isSimulated: true,
      },
      'lower-third',
      false
    );
  };

  const filteredMemoryRecords = useMemo(() => {
    if (!memorySearchQuery.trim()) return memoryRecords.slice(0, 5);
    const q = memorySearchQuery.toLowerCase();
    return memoryRecords
      .filter(
        (r) =>
          r.text.toLowerCase().includes(q) ||
          (r.englishTranslation?.toLowerCase().includes(q) ?? false) ||
          r.speaker.toLowerCase().includes(q) ||
          r.transcriptRef.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [memoryRecords, memorySearchQuery]);

  const safeGraphicIndex = Math.min(selectedGraphicIndex, Math.max(0, graphicAssets.length - 1));
  const previewAsset: GraphicAsset = graphicAssets[safeGraphicIndex] || {
    id: 'asset-fallback',
    type: 'lower-third',
    headline: 'PRIYA SWAMINATHAN',
    subline: 'Senior Anchor — National News Desk',
    storyTag: 'BroadcastIQ',
    category: 'Anchor ID',
    status: 'DRAFT',
    createdAt: '20:00:00',
    version: 1,
  };

  const activeReporterLabel =
    selectedReporterId === 'rep-ananya'
      ? 'Ananya Deshmukh • Bellandur / Ecospace'
      : selectedReporterId === 'rep-vikram'
        ? 'Vikram Malhotra • New Delhi Parliament'
        : selectedReporterId === 'rep-deepak'
          ? 'Deepak Narayanan • RBI Mumbai'
          : 'Rohan Sengupta • Vidhana Soudha';

  return (
    <div className="space-y-4 max-w-[1580px] mx-auto relative font-sans">
      {/* Confirmation Modals */}
      <ConfirmDialog
        isOpen={isConfirmResetOpen}
        title={t.app.confirmTitle}
        description={t.app.confirmResetBody}
        confirmLabel={t.live.resetSession}
        cancelLabel={t.app.confirmCancel}
        variant="warning"
        onConfirm={() => {
          resetSession();
          setIsConfirmResetOpen(false);
        }}
        onCancel={() => setIsConfirmResetOpen(false)}
      />

      <ConfirmDialog
        isOpen={rejectConfirmId !== null}
        title={t.app.confirmTitle}
        description={t.display.confirmRejectBody}
        confirmLabel={t.display.rejectAsset}
        cancelLabel={t.app.confirmCancel}
        variant="alert"
        onConfirm={() => {
          if (rejectConfirmId) rejectAsset(rejectConfirmId);
          setRejectConfirmId(null);
        }}
        onCancel={() => setRejectConfirmId(null)}
      />

      {/* Preset Feeds Modal */}
      {isPresetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsPresetModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#101724] border border-[#32435E] rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#222E42] pb-3">
              <div className="flex items-center gap-2">
                <SparklesIcon size={17} className="text-[#14B8A6]" />
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  {t.live.presetFeeds} ({t.app.demoDataNotice})
                </h3>
              </div>
              <button
                onClick={() => setIsPresetModalOpen(false)}
                className="text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded cursor-pointer"
                aria-label={t.app.close}
              >
                <XIcon size={16} />
              </button>
            </div>

            <div className="space-y-2.5">
              {Object.values(DEMO_FEEDS).map((preset) => {
                const isSelected =
                  activePresetId === preset.id && !customAudioFileName && !isMicIngestActive;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      selectPresetFeed(preset.id, true);
                      setIsPresetModalOpen(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/40'
                        : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1">
                      <span className="text-sm font-semibold text-[#F8FAFC]">{preset.name}</span>
                      <Badge variant="teal" size="sm">
                        {preset.primaryLanguage}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#94A3B8] line-clamp-2">{preset.description}</p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#222E42] text-[11px] text-[#64748B] font-mono">
                      <span>{preset.channel.split(':')[0]}</span>
                      <span>•</span>
                      <span>{preset.segments.length} segments</span>
                      <span>•</span>
                      <span>{preset.timedEvents.length} events</span>
                      <span className="ml-auto text-[#14B8A6]">
                        {Math.floor(preset.duration / 60)}m {preset.duration % 60}s
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TOP CONTROL DECK MASTHEAD & GLOBAL INGEST ACTIONS
         ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-4 py-3 bg-[#101724] border border-[#222E42] rounded-xl shadow-md">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Feed Selector */}
          <select
            aria-label={t.live.presetFeeds}
            value={activePresetId}
            onChange={(e) => selectPresetFeed(e.target.value, false)}
            className="bg-[#0B111C] text-xs text-[#F8FAFC] font-medium border border-[#222E42] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#14B8A6] cursor-pointer max-w-xs sm:max-w-sm"
          >
            {Object.values(DEMO_FEEDS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.channel} — {preset.shortName} ({preset.primaryLanguage})
              </option>
            ))}
          </select>

          {/* Honest Status Badges */}
          {isMicIngestActive ? (
            <Badge variant="alert" size="sm">
              <StatusDot status="alert" size="sm" pulse />
              LIVE MIC ({asrLanguage})
            </Badge>
          ) : customAudioFileName ? (
            <Badge variant="cyan" size="sm">
              <StatusDot status="cyan" size="sm" pulse={isPlaying} />
              FILE: {customAudioFileName.slice(0, 20)}
            </Badge>
          ) : isDemoAudioLoaded ? (
            <Badge variant="saffron" size="sm">
              <StatusDot status="warning" size="sm" pulse={isPlaying} />
              {t.live.demoFeedBadge}
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              {t.live.standby}
            </Badge>
          )}

          {/* ASR Language Selector */}
          <div className="flex items-center gap-1.5 bg-[#0B111C] border border-[#222E42] rounded-lg px-2 py-1 text-xs">
            <span className="text-[10px] font-mono text-[#64748B] uppercase">ASR:</span>
            <select
              aria-label={t.live.asrLangTitle}
              value={asrLanguage}
              onChange={(e) => setAsrLanguage(e.target.value as BroadcastAsrLanguage)}
              className="bg-transparent text-xs text-[#14B8A6] font-semibold outline-none cursor-pointer"
            >
              {BROADCAST_ASR_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#101724] text-[#F8FAFC]">
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsPresetModalOpen(true)}
            icon={<SparklesIcon size={13} />}
          >
            {t.live.switchPreset}
          </Button>

          <Button
            variant={isMicIngestActive ? 'alert' : 'secondary'}
            size="sm"
            onClick={() => void toggleMicrophoneStream()}
            icon={isMicIngestActive ? <MicOffIcon size={13} /> : <MicIcon size={13} />}
          >
            {isMicIngestActive ? t.live.stopMic : t.live.liveMicIngest}
          </Button>

          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#161F30] text-[#F8FAFC] border border-[#222E42] hover:bg-[#1E2A40] hover:border-[#32435E] transition-colors font-medium">
            <UploadIcon size={13} className="text-[#14B8A6]" />
            <span>{t.live.uploadAudio}</span>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void ingestCustomAudioFile(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => void transcribeUploadedMedia()}
            disabled={!customAudioFileName || isMicIngestActive || isTranscribingMedia}
            icon={
              isTranscribingMedia ? (
                <RefreshCwIcon size={13} className="animate-spin" />
              ) : (
                <SparklesIcon size={13} />
              )
            }
          >
            {isTranscribingMedia ? t.live.transcribingMedia : t.live.transcribeMedia}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => void translateUploadedMediaTranscript()}
            disabled={
              !customAudioFileName ||
              isMicIngestActive ||
              mediaTranscriptSegments.length === 0 ||
              isTranslatingMedia
            }
            icon={
              isTranslatingMedia ? (
                <RefreshCwIcon size={13} className="animate-spin" />
              ) : (
                <LayersIcon size={13} />
              )
            }
          >
            {isTranslatingMedia ? t.live.translating : t.live.translateToViewer}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsConfirmResetOpen(true)}
            icon={<RotateCcwIcon size={12} />}
            title={t.live.resetSession}
          >
            {t.live.resetSession}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={12} />}
            title={t.app.probeApi}
          >
            {connectionStatus === 'connected' ? t.app.apiLive : t.app.probeApi}
          </Button>
        </div>
      </div>

      {/* =========================================================================
          ROW 1: ZONE A (LIVE INTELLIGENCE - 8 COLS) + ZONE B (STORY CONTEXT - 4 COLS)
         ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ZONE A: LIVE BROADCAST INTELLIGENCE */}
        <div className="lg:col-span-8 space-y-4">
          <Card
            accentBorder={isPlaying || isMicIngestActive}
            title={
              <div className="flex items-center gap-2 min-w-0">
                <RadioIcon
                  size={16}
                  className={isPlaying || isMicIngestActive ? 'text-[#EF4444]' : 'text-[#14B8A6]'}
                />
                <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                  {t.live.title}
                </span>
              </div>
            }
            badge={
              <span className="font-mono text-xs text-[#22D3EE] px-2 py-0.5 rounded bg-[#0B111C] border border-[#222E42] flex items-center gap-1.5">
                <ClockIcon size={11} className="text-[#14B8A6]" />
                {formatTimecode(playbackTime)}
              </span>
            }
            actions={
              <button
                onClick={() => onSelectModule('realtime-intelligence')}
                className="flex items-center gap-1 text-xs font-medium text-[#14B8A6] hover:text-[#2DD4BF] cursor-pointer"
              >
                <span>{t.live.focusModule}</span>
                <ExternalLinkIcon size={12} />
              </button>
            }
          >
            <div className="space-y-3.5">
              {/* Program Monitor Frame */}
              <div className="relative w-full bg-[#070B12] border border-[#222E42] rounded-xl overflow-hidden flex flex-col justify-between p-3.5 gap-3">
                {/* Top Monitor Status Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-bold border ${
                        isPlaying || isMicIngestActive
                          ? 'bg-[#DC2626] border-[#EF4444] text-white'
                          : 'bg-[#101724] border-[#222E42] text-[#94A3B8]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPlaying || isMicIngestActive ? 'bg-white animate-pulse' : 'bg-[#64748B]'
                        }`}
                      />
                      {isPlaying || isMicIngestActive ? t.live.onAir : t.live.standby}
                    </span>
                    <span className="text-[#E2E8F0] font-sans font-medium truncate max-w-md">
                      {customAudioFileName ? customAudioFileName : currentFeed.name}
                    </span>
                  </div>

                  <div className="text-[#94A3B8]">
                    {isMicIngestActive
                      ? `MIC-01 • ${asrLanguage}`
                      : currentFeed.channel.split(':')[0]}
                  </div>
                </div>

                {/* Live Waveform Stage */}
                <div className="min-h-[82px] flex flex-col items-center justify-center py-1">
                  {isDemoAudioLoaded ? (
                    <div className="w-full max-w-md flex flex-col items-center gap-2">
                      <canvas
                        ref={waveformCanvasRef}
                        width={360}
                        height={46}
                        className="rounded max-w-full"
                      />
                      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
                        {isMicIngestActive ? (
                          <span className="text-[#EF4444]">
                            MIC ASR ACTIVE ({asrLanguage})
                            {interimSpeechText ? ` — "${interimSpeechText}"` : ''}
                          </span>
                        ) : currentSegment ? (
                          <>
                            <span className="px-2 py-0.5 rounded bg-[#161F30] border border-[#222E42] text-[#14B8A6] font-semibold">
                              {currentSegment.speaker} ({currentSegment.speakerRole})
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#0B111C] border border-[#222E42] text-[#94A3B8]">
                              {currentSegment.originalLanguage}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#94A3B8]">
                            {customAudioFileName
                              ? 'Local Audio Waveform Active'
                              : 'Ready — Press Play to start bulletin'}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2 py-2">
                      <p className="text-xs text-[#94A3B8] max-w-md">{t.live.awaitingFeed}</p>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => selectPresetFeed(activePresetId, true)}
                        icon={<PlayIcon size={12} />}
                      >
                        {t.live.loadDemoFeedCta}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Honest Limitation Notices */}
                {micStatusError && (
                  <div className="px-3 py-1.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/35 text-[11px] text-[#FBBF24]">
                    {micStatusError}
                  </div>
                )}
                {customAudioFileName && (
                  <div className="px-3 py-1.5 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-[11px] text-[#CBD5E1]">
                    {t.live.customAudioNotice}
                  </div>
                )}
                {!isSpeechRecognitionSupported && isMicIngestActive && !micStatusError && (
                  <div className="px-3 py-1.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/35 text-[11px] text-[#FBBF24]">
                    {t.live.browserSpeechUnavailable}
                  </div>
                )}

                {/* Player Controls */}
                <div className="bg-[#101724] p-2.5 rounded-lg border border-[#222E42] space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                      {formatTimecode(playbackTime)}
                    </span>
                    <input
                      type="range"
                      aria-label={t.live.scrubBar}
                      min="0"
                      max={feedDuration}
                      value={playbackTime}
                      onChange={(e) => seekTo(Number(e.target.value))}
                      disabled={!isDemoAudioLoaded || isMicIngestActive}
                      className="w-full accent-[#14B8A6] cursor-pointer h-1.5"
                    />
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      {formatTimecode(feedDuration)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={togglePlay}
                        disabled={isMicIngestActive}
                        className="p-1.5 text-[#090E17] bg-[#14B8A6] hover:bg-[#2DD4BF] rounded-md cursor-pointer disabled:opacity-40"
                        title={isPlaying ? t.live.pause : t.live.play}
                        aria-label={isPlaying ? t.live.pause : t.live.play}
                      >
                        {isPlaying ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                      </button>

                      <button
                        onClick={() => seekTo(0)}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="p-1.5 text-[#CBD5E1] hover:text-white rounded-md bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                        title={t.live.restart}
                      >
                        <RotateCcwIcon size={12} />
                      </button>

                      <button
                        onClick={() => seekTo(playbackTime - 10)}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="px-2 py-1 text-[11px] font-mono text-[#CBD5E1] hover:text-white rounded-md bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                      >
                        -10s
                      </button>
                      <button
                        onClick={() => seekTo(playbackTime + 10)}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="px-2 py-1 text-[11px] font-mono text-[#CBD5E1] hover:text-white rounded-md bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                      >
                        +10s
                      </button>

                      <div className="hidden sm:flex items-center gap-1 ml-1">
                        {[1, 1.25, 1.5].map((spd) => (
                          <button
                            key={spd}
                            onClick={() => setPlaybackSpeedLevel(spd)}
                            className={`text-[11px] font-mono px-1.5 py-0.5 rounded cursor-pointer ${
                              playbackSpeed === spd
                                ? 'bg-[#14B8A6]/25 text-[#2DD4BF] border border-[#14B8A6]/50 font-bold'
                                : 'text-[#94A3B8] hover:bg-[#161F30]'
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => {
                          const next = !isSpeechSynthEnabled;
                          setIsSpeechSynthEnabled(next);
                          if (!next) broadcastAudioEngine.stopSpeech();
                        }}
                        className={`text-[11px] px-2 py-1 rounded border transition-colors cursor-pointer ${
                          isSpeechSynthEnabled
                            ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                            : 'bg-[#161F30] text-[#94A3B8] border-[#222E42]'
                        }`}
                      >
                        {isSpeechSynthEnabled ? t.live.voiceReadbackOn : t.live.voiceReadbackOff}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={toggleMute}
                          className="p-1 text-[#CBD5E1] hover:text-[#14B8A6] cursor-pointer"
                          aria-label={t.live.toggleMute}
                        >
                          {isMuted ? <VolumeXIcon size={14} /> : <Volume2Icon size={14} />}
                        </button>
                        <input
                          type="range"
                          aria-label={t.live.volume}
                          min="0"
                          max="1"
                          step="0.05"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => setVolumeLevel(Number(e.target.value))}
                          className="w-16 accent-[#14B8A6] cursor-pointer h-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Synchronized Live Events Bar */}
              <div className="bg-[#0B111C] border border-[#222E42] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#F8FAFC] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#14B8A6]" />
                    {t.live.detectedEvents} ({liveEvents.length})
                  </span>
                  <button
                    onClick={() => openStoryContextForPreset(activePresetId)}
                    className="text-[11px] text-[#14B8A6] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <LayersIcon size={12} />
                    <span>{t.live.trackStory}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {liveEvents.slice(0, 3).map((ev) => (
                    <div
                      key={ev.id}
                      className={`p-2.5 rounded-lg border text-xs space-y-1.5 ${
                        ev.priority === 'critical'
                          ? 'bg-[#DC2626]/10 border-[#DC2626]/40'
                          : 'bg-[#101724] border-[#222E42]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                        <Badge
                          variant={ev.priority === 'critical' ? 'alert' : 'teal'}
                          size="sm"
                        >
                          {ev.type.toUpperCase()}
                        </Badge>
                        <span className="text-[#64748B]">{ev.timestamp}</span>
                      </div>
                      <p className="font-semibold text-[#F8FAFC] line-clamp-1">{ev.title}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-[#222E42]/60 text-[11px]">
                        {typeof ev.timeSeconds === 'number' ? (
                          <button
                            onClick={() => seekTo(ev.timeSeconds!)}
                            className="text-[#22D3EE] hover:underline font-mono cursor-pointer"
                          >
                            {t.live.jumpToMoment} ({ev.timeSeconds}s)
                          </button>
                        ) : (
                          <span className="text-[#64748B] truncate">{ev.source}</span>
                        )}
                        <button
                          onClick={() =>
                            sendDispatchToDisplayStudio(
                              {
                                id: `ev-gfx-${ev.id}`,
                                reporterId: 'rep-live',
                                reporterName: ev.source,
                                location: 'Live Event',
                                timestamp: ev.timestamp,
                                storyId: ev.storyId,
                                storyTag: currentFeed.shortName,
                                summary: ev.title,
                                textUpdate: ev.description,
                                status: ev.priority === 'critical' ? 'critical' : 'active',
                              },
                              ev.priority === 'critical' ? 'breaking-banner' : 'lower-third',
                              false
                            )
                          }
                          className="text-[#14B8A6] hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <TvIcon size={11} />
                          <span>{t.live.toGraphic}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Diarized Transcript Area */}
              <div className="bg-[#0B111C] border border-[#222E42] rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222E42] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#F8FAFC]">
                      {isMicIngestActive ? t.live.micTranscriptTitle : t.live.transcriptTitle}
                    </span>
                    <span className="text-[11px] font-mono text-[#64748B]">
                      ({filteredTranscriptSegments.length})
                    </span>
                    <span className="text-[10px] font-mono text-[#22D3EE] px-1.5 py-0.5 rounded bg-[#22D3EE]/10 border border-[#22D3EE]/30">
                      {selectedViewerLanguage.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowTranslations((prev) => !prev)}
                      className={`text-[11px] px-2 py-0.5 rounded border cursor-pointer ${
                        showTranslations
                          ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                          : 'bg-[#101724] text-[#94A3B8] border-[#222E42]'
                      }`}
                    >
                      {t.live.showTranslationToggle}
                    </button>
                    <button
                      onClick={() => setAutoScroll(!autoScroll)}
                      className={`text-[11px] font-mono px-2 py-0.5 rounded border cursor-pointer ${
                        autoScroll
                          ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                          : 'bg-[#101724] text-[#94A3B8] border-[#222E42]'
                      }`}
                    >
                      {autoScroll ? t.live.autoScrollOn : t.live.autoScrollOff}
                    </button>
                  </div>
                </div>

                {/* Search & Active Entity Filter */}
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder={t.live.searchTranscriptPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      leftIcon={<SearchIcon size={13} />}
                    />
                  </div>
                  {selectedEntityFilter && (
                    <button
                      onClick={() => setSelectedEntityFilter(null)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FBBF24] text-xs font-mono cursor-pointer shrink-0"
                    >
                      {selectedEntityFilter} ✕
                    </button>
                  )}
                </div>

                {isTranscribingMedia && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#14B8A6]/10 border border-[#14B8A6]/30 text-[11px] text-[#2DD4BF] flex items-center gap-2">
                    <RefreshCwIcon size={12} className="animate-spin shrink-0" />
                    <span>{t.live.transcribingMediaNotice}</span>
                  </div>
                )}
                {mediaTranscriptionError && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/40 text-[11px] text-[#FCA5A5]">
                    {t.live.transcriptionFailed}: {mediaTranscriptionError}
                  </div>
                )}
                {isTranslatingMedia && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-[11px] text-[#22D3EE] flex items-center gap-2">
                    <RefreshCwIcon size={12} className="animate-spin shrink-0" />
                    <span>{t.live.translationNotice}</span>
                  </div>
                )}
                {mediaTranslationError && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/40 text-[11px] text-[#FCA5A5]">
                    {t.live.translationFailed}: {mediaTranslationError}
                  </div>
                )}

                {/* Scrollable Transcript Feed */}
                <div
                  ref={transcriptScrollRef}
                  className="max-h-60 overflow-y-auto space-y-2 pr-1 text-xs select-text"
                >
                  {filteredTranscriptSegments.length > 0 ? (
                    filteredTranscriptSegments.map((seg) => {
                      const isCurrent =
                        isDemoAudioLoaded &&
                        playbackTime >= seg.startSeconds &&
                        playbackTime < seg.endSeconds;
                      const verifiedViewerTranslation = seg.viewerTranslation;
                      const demoReferenceTranslation = customAudioFileName
                        ? undefined
                        : seg.englishTranslation;
                      const displayedTranslation =
                        verifiedViewerTranslation ?? demoReferenceTranslation;
                      const translationBadge = verifiedViewerTranslation
                        ? t.live.viewerTranslationBadge
                        : t.live.asrTranslationBadge;
                      const translationLangCode = verifiedViewerTranslation
                        ? seg.viewerTranslationLanguage?.split('-')[0].toUpperCase() || '—'
                        : 'EN';

                      return (
                        <div
                          key={seg.id}
                          data-segment-id={seg.id}
                          onClick={() => !isMicIngestActive && seekTo(seg.startSeconds)}
                          className={`p-3 rounded-lg border transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/35'
                              : 'bg-[#101724] border-[#222E42] hover:border-[#32435E]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#222E42]/70">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                                  seg.speakerRole === 'anchor'
                                    ? 'bg-[#14B8A6]/20 text-[#2DD4BF]'
                                    : seg.speakerRole === 'reporter'
                                      ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                                      : 'bg-[#22D3EE]/15 text-[#22D3EE]'
                                }`}
                              >
                                {seg.speaker}
                              </span>
                              <span className="font-mono text-[11px] text-[#64748B]">
                                {seg.timestamp}
                              </span>
                              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[#0B111C] border border-[#222E42] text-[#94A3B8]">
                                {seg.originalLanguage}
                              </span>
                              {isCurrent && (
                                <Badge variant="alert" size="sm">
                                  <StatusDot status="alert" size="sm" pulse />
                                  {t.live.onAir}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSendSegmentToGraphic(seg);
                                }}
                                className="text-[11px] text-[#CBD5E1] hover:text-[#14B8A6] px-2 py-0.5 rounded border border-[#222E42] bg-[#0B111C] flex items-center gap-1 cursor-pointer"
                              >
                                <TvIcon size={11} />
                                <span>{t.live.toGraphic}</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void navigator.clipboard.writeText(
                                    `[${seg.timestamp}] ${seg.speaker}: ${seg.text}`
                                  );
                                  showToast(t.live.toastQuoteCopied);
                                }}
                                className="p-1 text-[#94A3B8] hover:text-white rounded border border-[#222E42] bg-[#0B111C] cursor-pointer"
                                title={t.live.copyQuote}
                              >
                                <CopyIcon size={11} />
                              </button>
                            </div>
                          </div>

                          {/* Original Verbatim Transcript */}
                          <div className="text-[#F8FAFC] leading-relaxed text-[13px]">
                            <span className="font-mono text-[10px] text-[#94A3B8] font-semibold mr-2">
                              [{t.live.asrOriginalBadge}]
                            </span>
                            <span>{seg.text}</span>
                          </div>

                          {/* Engine translation for uploads, scripted reference for demo feeds only */}
                          {showTranslations && displayedTranslation && (
                            <div
                              className={`mt-2 px-2.5 py-1.5 rounded text-[11px] border-l-2 ${
                                verifiedViewerTranslation
                                  ? 'bg-[#22D3EE]/10 border-[#22D3EE] text-[#CBD5E1]'
                                  : 'bg-[#090E17] border-[#14B8A6] text-[#94A3B8]'
                              }`}
                            >
                              <span
                                className={`font-mono text-[10px] font-semibold mr-2 ${
                                  verifiedViewerTranslation ? 'text-[#22D3EE]' : 'text-[#14B8A6]'
                                }`}
                              >
                                [{translationBadge} · {translationLangCode}]
                              </span>
                              <span>{displayedTranslation}</span>
                            </div>
                          )}

                          {/* Interactive Entity Tags */}
                          <div className="flex flex-wrap items-center gap-1 pt-2">
                            {seg.entities.map((ent, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEntityFilter(ent.text);
                                }}
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#090E17] border border-[#222E42] text-[#2DD4BF] hover:border-[#14B8A6] transition-colors cursor-pointer"
                              >
                                {ent.type}: {ent.text}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs text-[#94A3B8]">
                      {customAudioFileName
                        ? t.live.customAudioNotice
                        : t.live.noMatchingSegments}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* =========================================================================
            ZONE B: SMART STORY CONTEXT (4 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title={t.modules.storyContextName}
            subtitle={linkedStory.totalAirtime}
            badge={
              <Badge variant={linkedStory.status === 'RESUMED' ? 'saffron' : 'teal'} size="sm">
                {linkedStory.status}
              </Badge>
            }
            actions={
              <button
                onClick={() => openStoryContextForPreset(activePresetId)}
                className="text-xs text-[#14B8A6] hover:text-[#2DD4BF] flex items-center gap-1 cursor-pointer font-medium"
              >
                <span>{t.story.expandModule}</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0B111C] border border-[#222E42] space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#14B8A6] font-semibold uppercase">
                    {t.story.demoContextTag}
                  </span>
                  <span className="text-[#F59E0B]">
                    {t.story.interruptionDuration}: {linkedStory.interruptionDuration}
                  </span>
                </div>
                <h4 className="text-sm font-serif font-bold text-[#F8FAFC] leading-snug">
                  {linkedStory.headline}
                </h4>
              </div>

              {/* Timeline Progression Pills */}
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px]">
                {linkedStory.timelineSegments.slice(0, 3).map((phase, idx) => (
                  <button
                    key={phase.id}
                    onClick={() => jumpToBroadcastMoment(linkedStory.presetId, phase.seekSeconds)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      phase.type === 'interruption'
                        ? 'bg-[#DC2626]/10 border-[#DC2626]/40 text-[#FCA5A5]'
                        : phase.type === 'resumption'
                          ? 'bg-[#14B8A6]/15 border-[#14B8A6]/40 text-[#2DD4BF]'
                          : 'bg-[#0B111C] border-[#222E42] text-[#CBD5E1]'
                    }`}
                  >
                    <span className="block font-bold truncate">
                      {idx + 1}. {phase.label}
                    </span>
                    <span className="text-[10px] opacity-80">{phase.timeRange}</span>
                  </button>
                ))}
              </div>

              {/* Continuity Brief */}
              <div className="space-y-2 border-t border-[#222E42] pt-2.5">
                <div className="p-2.5 rounded-lg bg-[#0B111C] border border-[#222E42] space-y-1">
                  <span className="text-[10px] font-mono font-semibold text-[#94A3B8] uppercase">
                    {t.story.beforeInterruption}
                  </span>
                  <p className="text-[#CBD5E1] leading-relaxed">{linkedStory.narrativeBefore}</p>
                </div>

                <div className="p-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30 space-y-1">
                  <span className="text-[10px] font-mono font-semibold text-[#FBBF24] uppercase">
                    {t.story.duringInterruption}
                  </span>
                  <p className="text-[#F8FAFC] leading-relaxed">{linkedStory.newInfoReceived}</p>
                </div>

                <div className="p-2.5 rounded-lg bg-[#14B8A6]/10 border border-[#14B8A6]/30 space-y-1">
                  <span className="text-[10px] font-mono font-semibold text-[#2DD4BF] uppercase">
                    {t.story.resumptionSynthesis}
                  </span>
                  <p className="text-[#F8FAFC] leading-relaxed">
                    {linkedStory.narrativeResumption}
                  </p>
                </div>
              </div>

              {/* Key Soundbite Seek Button */}
              {linkedStory.quotes[0] && (
                <div className="p-2.5 rounded-lg bg-[#0B111C] border border-[#222E42] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#F8FAFC] block truncate">
                      {linkedStory.quotes[0].speaker}
                    </span>
                    <span className="text-[11px] text-[#94A3B8] block truncate">
                      "{linkedStory.quotes[0].text}"
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      seekTo(linkedStory.quotes[0].seekSeconds);
                      broadcastAudioEngine.speakSegment(
                        linkedStory.quotes[0].text,
                        'reporter',
                        linkedStory.quotes[0].language
                      );
                    }}
                    icon={<PlayIcon size={11} />}
                  >
                    {linkedStory.quotes[0].audioDuration}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* =========================================================================
          ROW 2: ZONE C (FIELD CONNECT) | ZONE D (DISPLAY STUDIO) | ZONE E (BROADCAST MEMORY)
         ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-start">
        {/* ZONE C: FIELD CONNECT */}
        <div className="lg:col-span-4">
          <Card
            title={
              <div className="flex items-center gap-2">
                <MapPinIcon size={15} className="text-[#F59E0B]" />
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  {t.modules.fieldConnectName}
                </span>
              </div>
            }
            badge={
              <Badge variant="saffron" size="sm">
                {t.field.simulatedUnitBadge}
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('field-connect')}
                className="text-xs text-[#14B8A6] hover:text-[#2DD4BF] flex items-center gap-1 cursor-pointer font-medium"
              >
                <span>{t.live.focusModule}</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center p-0.5 rounded-lg bg-[#0B111C] border border-[#222E42] text-[11px]">
                  <button
                    onClick={() => setMapScope('bengaluru')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapScope === 'bengaluru'
                        ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.field.bengaluruSector}
                  </button>
                  <button
                    onClick={() => setMapScope('national')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapScope === 'national'
                        ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.field.nationalBureaus}
                  </button>
                </div>
                <span className="text-[10px] text-[#64748B] font-mono uppercase">{t.app.simulatedMap}</span>
              </div>

              {/* Restrained Tactical Coordinate Preview */}
              <div className="relative aspect-[16/9] w-full rounded-lg bg-[#070B12] border border-[#222E42] p-2.5 overflow-hidden flex flex-col justify-between">
                <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#14B8A6_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
                  <span>{mapScope === 'bengaluru' ? t.field.bengaluruBureaus : t.field.delhiMumbai}</span>
                  <span className="text-[#F59E0B]">{t.app.demoPositions}</span>
                </div>

                <div className="relative z-10 flex-1 flex items-center justify-around px-2">
                  {mapScope === 'bengaluru' ? (
                    <>
                      <button
                        onClick={() => setSelectedReporterId('rep-rohan')}
                        className="flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#14B8A6] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-[#090E17]" />
                        </div>
                        <span className="text-[10px] font-mono text-[#F8FAFC] bg-black/80 px-1.5 rounded">
                          Vidhana Soudha
                        </span>
                      </button>
                      <button
                        onClick={() => setSelectedReporterId('rep-ananya')}
                        className="flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#F59E0B] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-[#090E17]" />
                        </div>
                        <span className="text-[10px] font-mono text-[#F8FAFC] bg-black/80 px-1.5 rounded">
                          Bellandur ORR
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setSelectedReporterId('rep-vikram')}
                        className="flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#14B8A6] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-[#090E17]" />
                        </div>
                        <span className="text-[10px] font-mono text-[#F8FAFC] bg-black/80 px-1.5 rounded">
                          New Delhi
                        </span>
                      </button>
                      <button
                        onClick={() => setSelectedReporterId('rep-deepak')}
                        className="flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#22D3EE] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-[#090E17]" />
                        </div>
                        <span className="text-[10px] font-mono text-[#F8FAFC] bg-black/80 px-1.5 rounded">
                          Mumbai RBI
                        </span>
                      </button>
                    </>
                  )}
                </div>

                <div className="relative z-10 text-[10px] font-mono text-[#94A3B8] truncate">
                  {activeReporterLabel}
                </div>
              </div>

              {/* Field Dispatches Stream */}
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {fieldDispatches.slice(0, 3).map((disp) => (
                  <div
                    key={disp.id}
                    className="p-2.5 rounded-lg border border-[#222E42] bg-[#0B111C] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#F8FAFC]">{disp.reporterName}</span>
                      <span className="font-mono text-[10px] text-[#64748B]">{disp.timestamp}</span>
                    </div>
                    <p className="text-[#CBD5E1] text-xs leading-relaxed">{disp.summary}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-[#222E42]/70 text-[11px]">
                      <button
                        onClick={() => pushDispatchToLive(disp, false)}
                        className="text-[#14B8A6] hover:underline font-medium cursor-pointer"
                      >
                        {t.field.pushToLive} →
                      </button>
                      <button
                        onClick={() => sendDispatchToDisplayStudio(disp, undefined, false)}
                        className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                      >
                        {t.field.sendToDisplay}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* ZONE D: DISPLAY STUDIO */}
        <div className="lg:col-span-4">
          <Card
            title={
              <div className="flex items-center gap-2">
                <TvIcon size={15} className="text-[#22D3EE]" />
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  {t.modules.displayStudioName}
                </span>
              </div>
            }
            badge={
              <Badge variant="saffron" size="sm">
                {pendingApprovalsCount} {t.display.filterPending}
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('display-engine')}
                className="text-xs text-[#14B8A6] hover:text-[#2DD4BF] flex items-center gap-1 cursor-pointer font-medium"
              >
                <span>{t.live.focusModule}</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                <span>{t.display.programOutputPreview}</span>
                <button
                  onClick={() => setShowSafeAreas(!showSafeAreas)}
                  className="text-[#14B8A6] hover:underline cursor-pointer"
                >
                  {showSafeAreas ? t.display.safeGuidesOn : t.display.safeGuidesOff}
                </button>
              </div>

              <BroadcastGraphicPreview
                asset={previewAsset}
                showSafeGuides={showSafeAreas}
                compact
              />

              {/* Graphic Assets Queue */}
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {graphicAssets.slice(0, 4).map((asset, idx) => (
                  <button
                    key={asset.id}
                    onClick={() => setSelectedGraphicIndex(idx)}
                    className={`w-full text-left p-2 rounded-lg border cursor-pointer transition-all ${
                      safeGraphicIndex === idx
                        ? 'bg-[#161F30] border-[#14B8A6]'
                        : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] pb-0.5">
                      <span className="font-semibold text-[#F8FAFC] truncate">{asset.headline}</span>
                      <Badge
                        variant={
                          asset.status === 'ON-AIR'
                            ? 'alert'
                            : asset.status === 'APPROVED'
                              ? 'approved'
                              : asset.status === 'PENDING'
                                ? 'saffron'
                                : 'neutral'
                        }
                        size="sm"
                      >
                        {asset.status}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-[#94A3B8] block truncate">
                      {asset.subline}
                    </span>
                  </button>
                ))}
              </div>

              {/* Producer Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 border-t border-[#222E42]">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => approveAssetForAir(previewAsset.id)}
                  className="w-full text-[11px]"
                >
                  {t.display.approveForAir}
                </Button>
                <Button
                  variant="saffron"
                  size="sm"
                  onClick={() => takeAssetOnAir(previewAsset.id)}
                  className="w-full text-[11px]"
                >
                  {t.display.takeOnAir}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => requestAssetRevision(previewAsset.id, 'Verify numbers')}
                  className="w-full text-[11px]"
                >
                  {t.display.requestRevision}
                </Button>
                <Button
                  variant="alert"
                  size="sm"
                  onClick={() => setRejectConfirmId(previewAsset.id)}
                  className="w-full text-[11px]"
                >
                  {t.display.rejectAsset}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* ZONE E: BROADCAST MEMORY */}
        <div className="lg:col-span-4">
          <Card
            title={
              <div className="flex items-center gap-2">
                <DatabaseIcon size={15} className="text-[#14B8A6]" />
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  {t.modules.broadcastMemoryName}
                </span>
              </div>
            }
            badge={
              <Badge variant="approved" size="sm">
                {memoryRecords.length} RECORDS
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('broadcast-memory')}
                className="text-xs text-[#14B8A6] hover:text-[#2DD4BF] flex items-center gap-1 cursor-pointer font-medium"
              >
                <span>{t.live.focusModule}</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <Input
                  placeholder={t.memory.searchPlaceholder}
                  value={memorySearchQuery}
                  onChange={(e) => setMemorySearchQuery(e.target.value)}
                  leftIcon={<SearchIcon size={13} />}
                />
                {memorySearchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMemorySearchQuery('')}
                  >
                    {t.memory.clearSearchBtn}
                  </Button>
                )}
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1 select-text">
                {filteredMemoryRecords.length > 0 ? (
                  filteredMemoryRecords.map((citation) => (
                    <div
                      key={citation.id}
                      className="p-2.5 rounded-lg border border-[#222E42] bg-[#0B111C] space-y-1.5 hover:border-[#32435E] transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-semibold text-[#F8FAFC] truncate">
                            {citation.speaker}
                          </span>
                          {citation.type === 'session' && (
                            <Badge variant="teal" size="sm">
                              {t.memory.sessionCaptureBadge}
                            </Badge>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-[#64748B] shrink-0">
                          {citation.timestamp}
                        </span>
                      </div>

                      <p className="text-[#CBD5E1] text-xs leading-relaxed">
                        "{citation.text}"
                      </p>

                      {citation.englishTranslation && (
                        <p className="text-[11px] text-[#94A3B8] border-l-2 border-[#14B8A6] pl-2">
                          {citation.englishTranslation}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-1 border-t border-[#222E42]/60 text-[10px] font-mono">
                        <button
                          onClick={() =>
                            jumpToBroadcastMoment(citation.presetId, citation.seekSeconds)
                          }
                          className="text-[#22D3EE] hover:underline cursor-pointer"
                        >
                          {t.memory.openInLive} →
                        </button>
                        <button
                          onClick={() => {
                            void navigator.clipboard.writeText(
                              `[${citation.timestamp}] ${citation.speaker}: "${citation.text}"`
                            );
                            showToast(t.memory.toastCitationCopied);
                          }}
                          className="text-[#14B8A6] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CopyIcon size={10} />
                          <span>{t.memory.copyCitation}</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-[#94A3B8]">
                    {t.memory.noResultsTitle}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
