import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { DEMO_FEEDS, type DemoSegment } from '../../data/demoFeeds.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  BROADCAST_ASR_LANGUAGES,
  SPOKEN_LANGUAGE_OPTIONS,
  TRANSCRIPT_LANGUAGE_OPTIONS,
  type SpokenLanguageSetting,
  type TranscriptLanguage,
} from '../../i18n/types.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { ConfirmDialog } from '../common/ConfirmDialog.tsx';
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
  MicIcon,
  MicOffIcon,
  CopyIcon,
  RotateCcwIcon,
  XIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const RealtimeIntelligenceView: React.FC<ModuleViewProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  const {
    liveEvents,
    isDemoAudioLoaded,
    activePresetId,
    currentFeed,
    isPlaying,
    isMuted,
    volume,
    playbackTime,
    feedDuration,
    playbackSpeed,
    isSpeechSynthEnabled,
    setIsSpeechSynthEnabled,
    customAudioFileName,
    customMediaKind,
    mediaError,
    mediaTranscriptSegments,
    mediaOriginalLanguage,
    mediaDetectedLanguage,
    isTranscribingMedia,
    mediaTranscriptionError,
    mediaTranslatedLanguage,
    isTranslatingMedia,
    mediaTranslationError,
    translateUploadedMediaTranscript,
    isMicIngestActive,
    interimSpeechText,
    micStatusError,
    activeTranscriptSegments,
    currentSegment,
    selectPresetFeed,
    resetSession,
    togglePlay,
    seekTo,
    restartFeed,
    toggleMute,
    setVolumeLevel,
    setPlaybackSpeedLevel,
    ingestCustomMediaFile,
    transcribeUploadedMedia,
    toggleMicrophoneStream,
    sendDispatchToDisplayStudio,
    openStoryContextForPreset,
    showToast,
  } = useBroadcastStore();

  const {
    t,
    asrLanguage,
    spokenLanguage,
    setSpokenLanguage,
    transcriptLanguage,
    setTranscriptLanguage,
    isSpeechRecognitionSupported,
  } = useI18n();

  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);

  const [streamMode, setStreamMode] = useState<'LIVE_STREAM' | 'FULL_RUNDOWN'>('FULL_RUNDOWN');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityFilter, setSelectedEntityFilter] = useState<string | null>(null);
  const [speakerFilter, setSpeakerFilter] = useState<'ALL' | 'anchor' | 'reporter' | 'guest'>('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const [showTranslations, setShowTranslations] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'BREAKING' | 'ENTITIES' | 'TOPICS'>('ALL');

  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const dispatchSeqRef = useRef<number>(500);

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
      const barCount = 40;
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
            normalizedAmp = Math.min(1.0, (rawFreq / 255) * 1.55 + 0.14);
          } else {
            const speechPulse = currentSegment || isMicIngestActive ? 0.65 : 0.22;
            normalizedAmp =
              Math.abs(Math.sin(syntheticPhase + i * 0.32)) * speechPulse + 0.1;
          }
        }

        const barHeight = Math.max(4, normalizedAmp * height);
        const y = (height - barHeight) / 2;

        if (isMicIngestActive) {
          ctx.fillStyle = '#EF4444';
        } else if (isPlaying && isDemoAudioLoaded) {
          const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
          grad.addColorStop(0, '#22D3EE');
          grad.addColorStop(1, '#14B8A6');
          ctx.fillStyle = grad;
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

  // Auto-scroll transcript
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

  // Escape closes modal
  useEffect(() => {
    if (!isPresetModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPresetModalOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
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

  const filteredTranscriptSegments = useMemo(() => {
    return activeTranscriptSegments.filter((seg) => {
      if (streamMode === 'LIVE_STREAM' && isDemoAudioLoaded && !isMicIngestActive) {
        if (seg.startSeconds > playbackTime + 1) return false;
      }
      if (speakerFilter !== 'ALL' && seg.speakerRole !== speakerFilter) {
        return false;
      }
      if (
        selectedEntityFilter &&
        !seg.entities.some((e) => e.text.toLowerCase() === selectedEntityFilter.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText = seg.text.toLowerCase().includes(q);
        const matchesTrans = seg.viewerTranslation?.toLowerCase().includes(q) ?? false;
        const matchesDemoTrans = seg.englishTranslation?.toLowerCase().includes(q) ?? false;
        const matchesSpeaker = seg.speaker.toLowerCase().includes(q);
        const matchesKeyword = seg.keywords.some((k) => k.toLowerCase().includes(q));
        if (
          !matchesText &&
          !matchesTrans &&
          !matchesDemoTrans &&
          !matchesSpeaker &&
          !matchesKeyword
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    activeTranscriptSegments,
    streamMode,
    isDemoAudioLoaded,
    isMicIngestActive,
    playbackTime,
    speakerFilter,
    selectedEntityFilter,
    searchQuery,
  ]);

  const filteredEvents = useMemo(() => {
    return liveEvents.filter((ev) => {
      if (activeFilter === 'BREAKING') return ev.type === 'breaking' || ev.priority === 'critical';
      if (activeFilter === 'ENTITIES') return ev.type === 'entity';
      if (activeFilter === 'TOPICS') return ev.type === 'topic' || ev.type === 'stat';
      return true;
    });
  }, [liveEvents, activeFilter]);

  const handleSendToGraphic = (seg: DemoSegment) => {
    // Uploaded files are transcribed verbatim; do not attach demo story context
    // that the media pipeline has not actually derived.
    const isUploadedMedia = Boolean(customAudioFileName) && !isMicIngestActive;
    sendDispatchToDisplayStudio(
      {
        id: `disp-${seg.id}-${dispatchSeqRef.current++}`,
        reporterId: isUploadedMedia ? 'media-upload' : 'rep-live',
        reporterName: seg.speaker,
        location: isUploadedMedia ? 'Local media upload' : currentFeed.channel.split(':')[0],
        timestamp: seg.timestamp,
        storyId: isUploadedMedia ? undefined : currentFeed.storyId,
        storyTag: isUploadedMedia ? 'Uploaded Media' : currentFeed.shortName,
        summary: seg.text.slice(0, 65),
        textUpdate: seg.viewerTranslation || seg.englishTranslation || seg.text,
        status: 'active',
        isSimulated: true,
      },
      'lower-third',
      false
    );
  };

  const highlightSearch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-[#14B8A6]/30 text-[#2DD4BF] px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const selectedAsrMeta =
    BROADCAST_ASR_LANGUAGES.find((l) => l.code === asrLanguage) || BROADCAST_ASR_LANGUAGES[0];
  const selectedViewerLanguage =
    TRANSCRIPT_LANGUAGE_OPTIONS.find((l) => l.code === transcriptLanguage) ||
    TRANSCRIPT_LANGUAGE_OPTIONS[0];

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto relative">
      {/* Confirm Reset Dialog */}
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
                <SparklesIcon size={18} className="text-[#14B8A6]" />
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
                      <span>{preset.segments.length} {t.live.segmentsCount}</span>
                      <span>•</span>
                      <span>{preset.timedEvents.length} {t.live.timedEventsCount}</span>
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

      {/* Editorial Ingest Control Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-4 py-3 bg-[#101724] border border-[#222E42] rounded-xl shadow-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <RadioIcon size={17} className="text-[#14B8A6]" />
            <span className="text-sm font-semibold text-[#F8FAFC]">{t.live.title}</span>
          </div>

          <select
            aria-label={t.live.sourceChannel}
            value={activePresetId}
            onChange={(e) => selectPresetFeed(e.target.value, false)}
            className="bg-[#0B111C] text-xs text-[#F8FAFC] border border-[#222E42] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#14B8A6] cursor-pointer max-w-xs sm:max-w-sm"
          >
            {Object.values(DEMO_FEEDS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.channel} — {preset.shortName} ({preset.primaryLanguage})
              </option>
            ))}
          </select>

          {/* Source spoken language is independent of viewer transcript language. */}
          <div
            className="flex items-center gap-1.5 bg-[#0B111C] border border-[#222E42] rounded-lg px-2.5 py-1 text-xs"
            title={t.live.spokenLanguage}
          >
            <span className="text-[10px] font-mono text-[#64748B] uppercase">
              {t.live.spokenLanguage}:
            </span>
            <select
              aria-label={t.live.spokenLanguage}
              value={spokenLanguage}
              onChange={(e) => setSpokenLanguage(e.target.value as SpokenLanguageSetting)}
              className="bg-transparent text-xs text-[#14B8A6] font-semibold outline-none cursor-pointer"
            >
              {SPOKEN_LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#101724] text-[#F8FAFC]">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className="flex items-center gap-1.5 bg-[#0B111C] border border-[#22D3EE]/30 rounded-lg px-2.5 py-1 text-xs"
            title={t.live.viewerTranscriptLanguage}
          >
            <span className="text-[10px] font-mono text-[#64748B] uppercase">
              {t.live.viewerTranscriptLanguage}:
            </span>
            <select
              aria-label={t.live.viewerTranscriptLanguage}
              value={transcriptLanguage}
              onChange={(e) => setTranscriptLanguage(e.target.value as TranscriptLanguage)}
              className="bg-transparent text-xs text-[#22D3EE] font-semibold outline-none cursor-pointer"
            >
              {TRANSCRIPT_LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#101724] text-[#F8FAFC]">
                  {l.label} — {l.bcp47}
                </option>
              ))}
            </select>
          </div>

          {isMicIngestActive ? (
            <Badge variant="alert" size="sm">
              <StatusDot status="alert" size="sm" pulse />
              MIC-01 ({asrLanguage})
            </Badge>
          ) : customAudioFileName ? (
            <Badge variant="cyan" size="sm">
              <StatusDot status="cyan" size="sm" pulse={isPlaying} />
              {customMediaKind === 'video' ? 'VIDEO FILE' : 'AUDIO FILE'}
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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsPresetModalOpen(true)}
            icon={<SparklesIcon size={13} />}
          >
            {t.live.presetFeeds}
          </Button>

          <Button
            variant={isMicIngestActive ? 'alert' : 'secondary'}
            size="sm"
            onClick={() => void toggleMicrophoneStream()}
            icon={isMicIngestActive ? <MicOffIcon size={13} /> : <MicIcon size={13} />}
          >
            {isMicIngestActive ? t.live.stopMic : t.live.liveMicIngest}
          </Button>

          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#161F30] text-[#F8FAFC] border border-[#222E42] hover:bg-[#1E2A40] transition-colors font-medium">
            <UploadIcon size={13} className="text-[#14B8A6]" />
            <span>{t.live.uploadAudio}</span>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void ingestCustomMediaFile(file, null);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>

          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#161F30] text-[#F8FAFC] border border-[#222E42] hover:bg-[#1E2A40] transition-colors font-medium">
            <UploadIcon size={13} className="text-[#22D3EE]" />
            <span>{t.live.uploadVideo}</span>
            <input
              type="file"
              accept="video/mp4,video/webm,.mp4,.webm"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void ingestCustomMediaFile(file, videoRef.current);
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
          >
            {t.live.resetSession}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={12} />}
          >
            {connectionStatus === 'connected' ? t.app.apiLive : t.app.probeApi}
          </Button>
        </div>
      </div>

      {/* Main Grid: Primary Monitor & Transcript (7 cols) | Live Event Stream (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Card
            accentBorder={isPlaying || isMicIngestActive}
            title={t.live.monitorTitle}
            subtitle={
              isMicIngestActive
                ? `MIC-01 (${asrLanguage})`
                : customAudioFileName || currentFeed.name
            }
            badge={
              <span className="font-mono text-xs text-[#22D3EE] px-2 py-0.5 rounded bg-[#0B111C] border border-[#222E42]">
                {formatTimecode(playbackTime)}
              </span>
            }
          >
            <div className="space-y-3">
              {/* Monitor Screen */}
              <div className="relative aspect-video w-full bg-[#070B12] border border-[#222E42] rounded-xl overflow-hidden flex flex-col justify-between p-3.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <div
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded border ${
                      isPlaying || isMicIngestActive
                        ? 'bg-[#DC2626] border-[#EF4444] text-white font-bold'
                        : 'bg-[#0B111C] border-[#222E42] text-[#94A3B8]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPlaying || isMicIngestActive ? 'bg-white animate-pulse' : 'bg-[#64748B]'
                      }`}
                    />
                    <span>{isPlaying || isMicIngestActive ? t.live.onAir : t.live.standby}</span>
                  </div>

                  <div className="flex items-center gap-2 px-2.5 py-0.5 rounded bg-[#0B111C]/90 border border-[#222E42] text-[#94A3B8]">
                    <span>{selectedAsrMeta.code}</span>
                    <span>•</span>
                    <span className="text-[#14B8A6]">
                      {customAudioFileName
                        ? 'LOCAL FILE'
                        : isMicIngestActive
                          ? 'MIC STREAM'
                          : 'DEMO FEED'}
                    </span>
                  </div>
                </div>

                {/* Monitor / Video / Waveform Stage */}
                <div className="flex-1 flex flex-col items-center justify-center text-center p-2 gap-2 min-h-0">
                  <div className={`w-full max-w-2xl flex-1 min-h-0 items-center justify-center ${customMediaKind === 'video' ? 'flex' : 'hidden'}`}>
                    <video
                      ref={videoRef}
                      className="w-full max-h-[260px] rounded-lg border border-[#222E42] bg-black object-contain"
                      playsInline
                      preload="metadata"
                      controls={false}
                      onClick={togglePlay}
                    />
                  </div>

                  {isDemoAudioLoaded ? (
                    <div className="space-y-2 w-full max-w-md flex flex-col items-center">
                      <canvas
                        ref={waveformCanvasRef}
                        width={340}
                        height={54}
                        className="rounded max-w-full"
                      />
                      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
                        {isMicIngestActive ? (
                          <span className="text-[#EF4444]">
                            MIC STREAM ACTIVE ({asrLanguage})
                          </span>
                        ) : currentSegment ? (
                          <>
                            <span className="px-2.5 py-0.5 rounded bg-[#161F30] border border-[#222E42] text-[#14B8A6] font-semibold">
                              {currentSegment.speaker} ({currentSegment.speakerRole})
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#0B111C] border border-[#222E42] text-[#CBD5E1]">
                              {currentSegment.originalLanguage}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#94A3B8]">
                            {customAudioFileName || 'Press Play to start bulletin'}
                          </span>
                        )}
                      </div>
                      {customMediaKind === 'video' && (
                        <p className="text-[11px] text-[#94A3B8]">Video playback is synced to the timeline. Use controls below to play/pause/seek/adjust volume.</p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center space-y-2.5">
                      <RadioIcon size={30} className="mx-auto text-[#64748B]" />
                      <p className="text-xs text-[#94A3B8] max-w-sm">{t.live.awaitingFeed}</p>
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

                {/* Audio Scrub & Playback Bar */}
                <div className="space-y-2 bg-[#0B111C]/90 p-2.5 rounded-lg border border-[#222E42]">
                  <div className="flex items-center gap-2">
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

                  <div className="flex flex-wrap items-center justify-between text-xs text-[#94A3B8] gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={togglePlay}
                        disabled={isMicIngestActive}
                        className="p-1.5 text-[#090E17] bg-[#14B8A6] hover:bg-[#2DD4BF] rounded cursor-pointer disabled:opacity-40"
                        title={isPlaying ? t.live.pause : t.live.play}
                        aria-label={isPlaying ? t.live.pause : t.live.play}
                      >
                        {isPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                      </button>

                      <button
                        onClick={restartFeed}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="p-1.5 text-[#CBD5E1] hover:text-white rounded bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                        title={t.live.restart}
                      >
                        <RotateCcwIcon size={13} />
                      </button>

                      <button
                        onClick={() => seekTo(playbackTime - 10)}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="px-2 py-1 text-[11px] font-mono text-[#CBD5E1] hover:text-white rounded bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                      >
                        -10s
                      </button>
                      <button
                        onClick={() => seekTo(playbackTime + 10)}
                        disabled={!isDemoAudioLoaded || isMicIngestActive}
                        className="px-2 py-1 text-[11px] font-mono text-[#CBD5E1] hover:text-white rounded bg-[#161F30] border border-[#222E42] cursor-pointer disabled:opacity-40"
                      >
                        +10s
                      </button>

                      <div className="flex items-center gap-1 font-mono text-[11px]">
                        {[1, 1.25, 1.5].map((speed) => (
                          <button
                            key={speed}
                            onClick={() => setPlaybackSpeedLevel(speed)}
                            className={`px-1.5 py-0.5 rounded cursor-pointer ${
                              playbackSpeed === speed
                                ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                                : 'hover:bg-[#161F30]'
                            }`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          const next = !isSpeechSynthEnabled;
                          setIsSpeechSynthEnabled(next);
                          if (!next) broadcastAudioEngine.stopSpeech();
                        }}
                        className={`text-[11px] px-2 py-0.5 rounded font-mono border transition-colors cursor-pointer ${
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
                          className="p-1 text-[#F8FAFC] hover:text-[#14B8A6] cursor-pointer"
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

              {/* Honest Technical Capability Notice */}
              <div className="px-3 py-2 rounded-lg bg-[#0B111C] border border-[#222E42] text-[11px] text-[#94A3B8] flex items-center justify-between gap-2">
                <span>{selectedAsrMeta.note}</span>
                {!isSpeechRecognitionSupported && (
                  <Badge variant="warning" size="sm">
                    Web Speech API N/A
                  </Badge>
                )}
              </div>
              {micStatusError && (
                <div className="px-3 py-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-xs text-[#FBBF24]">
                  {micStatusError}
                </div>
              )}
              {mediaError && (
                <div className="px-3 py-2 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/40 text-xs text-[#FCA5A5]">
                  {mediaError}
                </div>
              )}
              {isTranscribingMedia && (
                <div className="px-3 py-2 rounded-lg bg-[#14B8A6]/10 border border-[#14B8A6]/30 text-xs text-[#2DD4BF] flex items-center gap-2">
                  <RefreshCwIcon size={13} className="animate-spin shrink-0" />
                  <span>{t.live.transcribingMediaNotice}</span>
                </div>
              )}
              {!isTranscribingMedia &&
                !mediaTranscriptionError &&
                customAudioFileName &&
                mediaTranscriptSegments.length > 0 && (
                  <div className="px-3 py-2 rounded-lg bg-[#14B8A6]/10 border border-[#14B8A6]/30 text-xs text-[#2DD4BF]">
                    {t.live.transcriptionCompleted} · {mediaTranscriptSegments.length}
                  </div>
                )}
              {mediaOriginalLanguage && (
                <div className="px-3 py-2 rounded-lg bg-[#101724] border border-[#222E42] text-xs text-[#CBD5E1]">
                  <span className="font-mono text-[10px] text-[#94A3B8] uppercase mr-2">
                    {t.live.detectedLanguage}:
                  </span>
                  <span className="text-[#14B8A6] font-semibold">
                    {mediaDetectedLanguage || mediaOriginalLanguage}
                  </span>
                  {' → '}
                  <span className="text-[#F8FAFC]">{mediaOriginalLanguage}</span>
                </div>
              )}
              {isTranslatingMedia && (
                <div className="px-3 py-2 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-[#22D3EE] flex items-center gap-2">
                  <RefreshCwIcon size={13} className="animate-spin shrink-0" />
                  <span>{t.live.translationNotice}</span>
                </div>
              )}
              {!isTranslatingMedia &&
                !mediaTranslationError &&
                mediaTranslatedLanguage &&
                customAudioFileName && (
                  <div className="px-3 py-2 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-[#22D3EE]">
                    {t.live.translationCompleted} · {selectedViewerLanguage.label} ·{' '}
                    {mediaTranslatedLanguage === mediaOriginalLanguage
                      ? t.live.sameLanguageNotice
                      : t.live.viewerTranscriptLanguage}
                  </div>
                )}
              {!isTranslatingMedia &&
                !mediaTranslationError &&
                !mediaTranslatedLanguage &&
                mediaTranscriptSegments.length > 0 &&
                customAudioFileName && (
                  <div className="px-3 py-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-xs text-[#FBBF24]">
                    {t.live.translationUnavailable}
                  </div>
                )}
              {mediaTranslationError && (
                <div className="px-3 py-2 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/40 text-xs text-[#FCA5A5]">
                  <span className="font-semibold">{t.live.translationFailed}: </span>
                  <span>{mediaTranslationError}</span>
                </div>
              )}
              {mediaTranscriptionError && (
                <div className="px-3 py-2 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/40 text-xs text-[#FCA5A5]">
                  <span className="font-semibold">{t.live.transcriptionFailed}: </span>
                  <span>{mediaTranscriptionError}</span>
                </div>
              )}
              {customAudioFileName && (
                <div className="px-3 py-2 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-[#CBD5E1]">
                  {customMediaKind === 'video' ? t.live.customVideoNotice : t.live.customAudioNotice}
                </div>
              )}
            </div>
          </Card>

          {/* Real-Time Speech Transcript Card */}
          <Card
            title={t.live.transcriptTitle}
            subtitle={
              isMicIngestActive
                ? `MIC-01 Live Stream (${asrLanguage})`
                : customAudioFileName
                  ? customMediaKind === 'video' ? 'Local Video Mode' : 'Local Audio Mode'
                  : currentFeed.shortName
            }
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center p-0.5 rounded-lg bg-[#0B111C] border border-[#222E42] text-[11px]">
                  <button
                    onClick={() => setStreamMode('LIVE_STREAM')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      streamMode === 'LIVE_STREAM'
                        ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {t.live.liveStreamMode}
                  </button>
                  <button
                    onClick={() => setStreamMode('FULL_RUNDOWN')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      streamMode === 'FULL_RUNDOWN'
                        ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {t.live.fullRundownMode}
                  </button>
                </div>

                <button
                  onClick={() => setShowTranslations((p) => !p)}
                  className={`text-[11px] px-2 py-1 rounded-md border cursor-pointer ${
                    showTranslations
                      ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                      : 'text-[#94A3B8] border-[#222E42]'
                  }`}
                >
                  {t.live.showTranslationToggle}
                </button>

                <button
                  onClick={() => setAutoScroll(!autoScroll)}
                  className={`text-[11px] px-2 py-1 rounded-md font-mono border cursor-pointer ${
                    autoScroll
                      ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                      : 'text-[#94A3B8] border-[#222E42]'
                  }`}
                >
                  {autoScroll ? t.live.autoScrollOn : t.live.autoScrollOff}
                </button>
              </div>
            }
          >
            <div className="space-y-3">
              {/* Search & Speaker Filter */}
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="flex-1 w-full">
                  <Input
                    placeholder={t.live.searchTranscriptPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    leftIcon={<SearchIcon size={14} />}
                  />
                </div>

                <div className="flex items-center gap-1 text-[11px] font-mono shrink-0">
                  {(['ALL', 'anchor', 'reporter', 'guest'] as const).map((role) => (
                    <button
                      key={role}
                      onClick={() => setSpeakerFilter(role)}
                      className={`px-2 py-1 rounded cursor-pointer uppercase ${
                        speakerFilter === role
                          ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                          : 'bg-[#0B111C] text-[#94A3B8] border border-[#222E42] hover:text-white'
                      }`}
                    >
                      {role === 'ALL'
                        ? t.live.allSpeakers
                        : role === 'anchor'
                          ? t.live.speakerAnchor
                          : role === 'reporter'
                            ? t.live.speakerReporter
                            : t.live.speakerGuest}
                    </button>
                  ))}
                </div>
              </div>

              {selectedEntityFilter && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#F59E0B]/40 text-xs">
                  <span className="text-[#FBBF24] font-mono">{t.live.entityPrefix}: {selectedEntityFilter}</span>
                  <button
                    onClick={() => setSelectedEntityFilter(null)}
                    className="text-[#94A3B8] hover:text-white text-xs cursor-pointer"
                  >
                    {t.live.clearFilter} ✕
                  </button>
                </div>
              )}

              {isMicIngestActive && interimSpeechText && (
                <div className="p-3 rounded-xl bg-[#0B111C] border border-[#EF4444]/50 text-xs">
                  <div className="flex items-center gap-2 text-[#EF4444] font-mono mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
                    <span>LIVE MIC ASR ({asrLanguage})...</span>
                  </div>
                  <p className="text-[#F8FAFC] italic">"{interimSpeechText}"</p>
                </div>
              )}

              <div
                ref={transcriptScrollRef}
                className="h-80 overflow-y-auto space-y-2.5 pr-1 text-sm select-text"
              >
                {isDemoAudioLoaded ? (
                  filteredTranscriptSegments.length > 0 ? (
                    filteredTranscriptSegments.map((seg) => {
                      const isCurrent =
                        playbackTime >= seg.startSeconds && playbackTime < seg.endSeconds;
                      const verifiedViewerTranslation = seg.viewerTranslation;
                      // Demo reference text is scripted data and is only shown for demo feeds,
                      // never for uploaded media.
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
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/40 shadow-lg'
                              : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-1.5 mb-1.5 border-b border-[#222E42]/80">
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
                              <span className="text-[#64748B] text-[11px] font-mono">
                                {seg.timestamp}
                              </span>
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#101724] border border-[#222E42] text-[#94A3B8]">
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
                                  handleSendToGraphic(seg);
                                }}
                                className="text-[11px] text-[#CBD5E1] hover:text-[#14B8A6] px-2 py-1 rounded bg-[#101724] border border-[#222E42] flex items-center gap-1 cursor-pointer"
                              >
                                <TvIcon size={12} />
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
                                className="p-1 text-[#94A3B8] hover:text-white rounded bg-[#101724] border border-[#222E42] cursor-pointer"
                                title={t.live.copyQuote}
                              >
                                <CopyIcon size={12} />
                              </button>
                            </div>
                          </div>

                          <div className="pt-1 text-[#F8FAFC] leading-relaxed text-sm">
                            <span className="font-mono text-[10px] text-[#94A3B8] font-semibold mr-2">
                              [{t.live.asrOriginalBadge}]
                            </span>
                            <span>{highlightSearch(seg.text, searchQuery)}</span>
                          </div>

                          {showTranslations && displayedTranslation && (
                            <div
                              className={`mt-2 px-2.5 py-1.5 rounded text-xs border-l-2 ${
                                verifiedViewerTranslation
                                  ? 'bg-[#22D3EE]/10 border-[#22D3EE] text-[#CBD5E1]'
                                  : 'bg-[#101724] border-[#14B8A6] text-[#94A3B8]'
                              }`}
                            >
                              <span
                                className={`font-mono text-[10px] font-semibold mr-2 ${
                                  verifiedViewerTranslation ? 'text-[#22D3EE]' : 'text-[#14B8A6]'
                                }`}
                              >
                                [{translationBadge} · {translationLangCode}]
                              </span>
                              <span>{highlightSearch(displayedTranslation, searchQuery)}</span>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5 pt-2">
                            {seg.entities.map((ent, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEntityFilter(ent.text);
                                }}
                                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101724] border border-[#222E42] text-[#2DD4BF] hover:border-[#14B8A6] transition-colors cursor-pointer"
                              >
                                {ent.type}: {ent.text}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-xs text-[#94A3B8] space-y-2">
                      <SearchIcon size={20} className="text-[#64748B]" />
                      <p>
                        {customAudioFileName && mediaTranscriptSegments.length === 0
                          ? t.live.mediaTranscriptEmpty
                          : t.live.noMatchingSegments}
                      </p>
                    </div>
                  )
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-xs text-[#94A3B8] space-y-3">
                    <RadioIcon size={26} className="text-[#64748B]" />
                    <p className="max-w-sm">{t.live.awaitingFeed}</p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => selectPresetFeed('transit', true)}
                      icon={<PlayIcon size={12} />}
                    >
                      {t.live.loadDemoFeedCta}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* B. LIVE EVENT & ENTITY STREAM (5 of 12 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            title={t.live.detectedEvents}
            subtitle={`${filteredEvents.length} events`}
            actions={
              <div className="flex items-center gap-1 text-[11px] font-mono">
                {(['ALL', 'BREAKING', 'ENTITIES', 'TOPICS'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      activeFilter === filter
                        ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                        : 'text-[#94A3B8] hover:bg-[#161F30]'
                    }`}
                  >
                    {filter === 'ALL'
                      ? t.live.eventFilterAll
                      : filter === 'BREAKING'
                        ? t.live.eventFilterBreaking
                        : filter === 'ENTITIES'
                          ? t.live.eventFilterEntities
                          : t.live.eventFilterTopics}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-[640px] overflow-y-auto space-y-2.5 pr-1 text-xs">
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    event.priority === 'critical'
                      ? 'bg-[#DC2626]/10 border-[#DC2626]/50'
                      : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#222E42]/80 mb-1.5">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          event.type === 'breaking'
                            ? 'alert'
                            : event.type === 'entity'
                              ? 'cyan'
                              : event.type === 'topic'
                                ? 'saffron'
                                : 'teal'
                        }
                        size="sm"
                      >
                        {event.type.toUpperCase()}
                      </Badge>
                      <span className="text-[11px] text-[#64748B] font-mono">
                        {event.timestamp}
                      </span>
                    </div>

                    <span className="text-[10px] text-[#94A3B8] font-mono truncate">
                      {event.source}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-[#F8FAFC]">{event.title}</h4>
                  <p className="text-xs text-[#CBD5E1] mt-1 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-[#222E42]/60 flex items-center justify-between text-[11px]">
                    {typeof event.timeSeconds === 'number' ? (
                      <button
                        onClick={() => seekTo(event.timeSeconds!)}
                        className="text-[#22D3EE] hover:underline font-mono cursor-pointer"
                      >
                        {t.live.jumpToMoment} @ {event.timeSeconds}s
                      </button>
                    ) : (
                      <span className="text-[#64748B]">{t.live.sessionEvent}</span>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() =>
                          sendDispatchToDisplayStudio(
                            {
                              id: `event-disp-${event.id}-${dispatchSeqRef.current++}`,
                              reporterId: 'rep-event',
                              reporterName: event.source,
                              location: currentFeed.shortName,
                              timestamp: event.timestamp,
                              storyId: event.storyId || currentFeed.storyId,
                              storyTag: currentFeed.shortName,
                              summary: event.title,
                              textUpdate: event.description,
                              status: event.priority === 'critical' ? 'critical' : 'active',
                            },
                            event.priority === 'critical' ? 'breaking-banner' : 'lower-third',
                            false
                          )
                        }
                        className="text-[11px] text-[#CBD5E1] hover:text-[#14B8A6] px-2 py-0.5 rounded bg-[#101724] border border-[#222E42] cursor-pointer flex items-center gap-1"
                      >
                        <TvIcon size={11} />
                        <span>{t.live.toGraphic}</span>
                      </button>

                      <button
                        onClick={() => openStoryContextForPreset(event.presetId || activePresetId)}
                        className="text-[#14B8A6] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <LayersIcon size={11} />
                        <span>{t.live.trackStory}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* C. BOTTOM TIMELINE: Interactive Broadcast Rundown */}
      <Card
        title={t.live.rundownTimeline}
        subtitle={`${currentFeed.name} (${t.live.seekToChapterHint})`}
        badge={
          <span className="font-mono text-xs text-[#22D3EE]">
            {formatTimecode(playbackTime)} / {formatTimecode(feedDuration)}
          </span>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 bg-[#0B111C] p-2.5 rounded-xl border border-[#222E42] text-xs">
          {currentFeed.rundownChapters.map((chapter) => {
            const isActiveChapter =
              isDemoAudioLoaded &&
              playbackTime >= chapter.startSeconds &&
              playbackTime < chapter.endSeconds;

            return (
              <button
                key={chapter.id}
                onClick={() => seekTo(chapter.startSeconds)}
                className={`text-left rounded-lg p-2.5 border transition-all cursor-pointer ${
                  isActiveChapter
                    ? 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/40 text-[#F8FAFC]'
                    : 'bg-[#101724] border-[#222E42] text-[#94A3B8] hover:border-[#32435E] hover:text-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-semibold text-xs truncate">{chapter.label}</span>
                  {isActiveChapter && (
                    <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping shrink-0" />
                  )}
                </div>
                <span className="text-[10px] text-[#64748B] font-mono block mt-1">
                  {chapter.timeRange}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
