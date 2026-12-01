import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import type { ModuleId } from '../../types/modules.ts';
import { useBroadcastStore, type GraphicAsset } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { DEMO_FEEDS, type DemoSegment, type DemoFeedPreset } from '../../data/demoFeeds.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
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
  CheckCircle2Icon,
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
    liveEvents,
    addLiveEvent,
    isDemoAudioLoaded,
    activePresetId,
    setActivePresetId,
    loadDemoAudioAndTranscript,
    resetDemoAudio,
    fieldDispatches,
    pushDispatchToLive,
    sendDispatchToDisplayStudio,
    graphicAssets,
    approveAssetForAir,
    requestAssetRevision,
    rejectAsset,
    pendingApprovalsCount,
  } = useBroadcastStore();

  // Active Demo Feed definition (Default: Namma Metro Phase 3)
  const currentFeed: DemoFeedPreset = DEMO_FEEDS[activePresetId] || DEMO_FEEDS.transit;

  // Ingestion & Channel State
  const [selectedChannel, setSelectedChannel] = useState<string>(currentFeed.channel);
  const [isMicIngestActive, setIsMicIngestActive] = useState(false);
  const [customAudioFileName, setCustomAudioFileName] = useState<string | null>(null);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);

  // Audio Playback & Timecode State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [playbackTime, setPlaybackTime] = useState(0); // in seconds
  const [customAudioDuration, setCustomAudioDuration] = useState<number | null>(null);
  const feedDuration = customAudioDuration ?? (currentFeed.duration || 175);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isSpeechSynthEnabled, setIsSpeechSynthEnabled] = useState(true);

  // Transcript Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityFilter, setSelectedEntityFilter] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Tactical Map Selection
  const [selectedReporterId, setSelectedReporterId] = useState<string>('rep-rohan');
  const [mapScope, setMapScope] = useState<'bengaluru' | 'national'>('bengaluru');

  // Display Studio Graphic Selection
  const [selectedGraphicIndex, setSelectedGraphicIndex] = useState<number>(0);
  const [showSafeAreas, setShowSafeAreas] = useState<boolean>(true);

  // Memory Archive Search
  const [memorySearchQuery, setMemorySearchQuery] = useState('');

  // UI Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs
  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastSpokenSegmentIdRef = useRef<string | null>(null);
  const dispatchSeqRef = useRef<number>(100);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Synchronized Playback Ticker
  useEffect(() => {
    if (!isPlaying || !isDemoAudioLoaded) return;

    const intervalMs = Math.round(1000 / playbackSpeed);
    const timer = setInterval(() => {
      setPlaybackTime((prev) => {
        if (prev >= feedDuration) {
          setIsPlaying(false);
          broadcastAudioEngine.stopAmbientTone();
          broadcastAudioEngine.stopSpeech();
          return feedDuration;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, isDemoAudioLoaded, feedDuration, playbackSpeed]);

  // Active Segment Calculation
  const currentSegment = useMemo(() => {
    return currentFeed.segments.find(
      (seg) => playbackTime >= seg.startSeconds && playbackTime <= seg.endSeconds
    );
  }, [currentFeed.segments, playbackTime]);

  // Handle Speech Synthesis on Playback
  useEffect(() => {
    if (!isPlaying || !isDemoAudioLoaded || isMicIngestActive) return;

    if (
      currentSegment &&
      currentSegment.id !== lastSpokenSegmentIdRef.current &&
      isSpeechSynthEnabled &&
      !isMuted
    ) {
      lastSpokenSegmentIdRef.current = currentSegment.id;
      broadcastAudioEngine.speakSegment(currentSegment.text, currentSegment.speakerRole);
    }
  }, [isPlaying, isDemoAudioLoaded, currentSegment, isSpeechSynthEnabled, isMuted, isMicIngestActive]);

  // Waveform Canvas Visualizer with Web Audio Analyser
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
      const barCount = 32;
      const barWidth = width / barCount - 2;

      if (isDemoAudioLoaded && isPlaying) {
        broadcastAudioEngine.getFrequencyData(freqData as unknown as Uint8Array<ArrayBuffer>);
      }

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 2);
        let normalizedAmp = 0.08;

        if (isPlaying && isDemoAudioLoaded) {
          const rawFreq = freqData[i % freqData.length] || 0;
          if (rawFreq > 5) {
            normalizedAmp = Math.min(1.0, (rawFreq / 255) * 1.5 + 0.15);
          } else {
            const speechPulse = currentSegment ? 0.65 : 0.2;
            normalizedAmp =
              Math.abs(Math.sin(syntheticPhase + i * 0.32)) * speechPulse + 0.1;
          }
        }

        const barHeight = Math.max(3, normalizedAmp * height);
        const y = (height - barHeight) / 2;

        if (isPlaying && isDemoAudioLoaded) {
          ctx.fillStyle = '#167D78';
        } else {
          ctx.fillStyle = '#23313E';
        }

        ctx.fillRect(x, y, barWidth, barHeight);
      }

      syntheticPhase += 0.09;
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, isDemoAudioLoaded, currentSegment]);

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

  // Audio Playback Controls
  const togglePlay = () => {
    if (!isDemoAudioLoaded) {
      loadDemoAudioAndTranscript();
    }

    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);

    if (nextPlaying) {
      broadcastAudioEngine.startAmbientTone();
      if (customAudioFileName) {
        broadcastAudioEngine.playCustomAudio();
      }
    } else {
      broadcastAudioEngine.stopAmbientTone();
      broadcastAudioEngine.stopSpeech();
      if (customAudioFileName) {
        broadcastAudioEngine.pauseCustomAudio();
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    broadcastAudioEngine.setMuted(nextMuted);
  };

  const seekTo = (seconds: number) => {
    const clamped = Math.max(0, Math.min(feedDuration, seconds));
    setPlaybackTime(clamped);
    lastSpokenSegmentIdRef.current = null;
    broadcastAudioEngine.stopSpeech();

    if (customAudioFileName) {
      broadcastAudioEngine.seekCustomAudio(clamped);
    }
  };

  // Custom Audio File Ingestion
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCustomAudioFileName(file.name);
      setSelectedChannel(`FILE: ${file.name}`);
      setIsMicIngestActive(false);

      const duration = await broadcastAudioEngine.loadCustomAudioFile(file);
      setCustomAudioDuration(Math.round(duration));
      setPlaybackTime(0);
      loadDemoAudioAndTranscript();
      setIsPlaying(true);
      broadcastAudioEngine.playCustomAudio();

      showToast(`Audio Ingested: ${file.name} (${Math.round(duration)}s)`);
    } catch {
      showToast('Could not load audio file. Supported formats: MP3, WAV, AAC');
    }
  };

  // Preset Selection
  const handleSelectPreset = (presetKey: string) => {
    setActivePresetId(presetKey);
    setCustomAudioFileName(null);
    setCustomAudioDuration(null);
    setIsMicIngestActive(false);
    setPlaybackTime(0);
    setIsPlaying(false);
    broadcastAudioEngine.stopSpeech();
    broadcastAudioEngine.stopAmbientTone();
    broadcastAudioEngine.stopCustomAudio();
    loadDemoAudioAndTranscript(presetKey);
    setIsPresetModalOpen(false);

    const preset = DEMO_FEEDS[presetKey];
    if (preset) {
      setSelectedChannel(preset.channel);
      showToast(`Ingesting: ${preset.name}`);
    }
  };

  // Formatter for SMPTE Timecode: 00:MM:SS:FF
  const formatTimecode = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    const frames = ((seconds * 29.97) % 30).toFixed(0).padStart(2, '0');
    return `00:${mins}:${secs}:${frames}`;
  };

  // Filtered Segments
  const filteredTranscriptSegments = useMemo(() => {
    return currentFeed.segments.filter((seg) => {
      if (
        selectedEntityFilter &&
        !seg.entities.some((e) => e.text.toLowerCase() === selectedEntityFilter.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText = seg.text.toLowerCase().includes(q);
        const matchesSpeaker = seg.speaker.toLowerCase().includes(q);
        const matchesKeyword = seg.keywords.some((k) => k.toLowerCase().includes(q));
        if (!matchesText && !matchesSpeaker && !matchesKeyword) return false;
      }
      return true;
    });
  }, [currentFeed.segments, selectedEntityFilter, searchQuery]);

  // Send Segment to Display Studio as Graphic
  const handleSendToGraphic = (seg: DemoSegment) => {
    sendDispatchToDisplayStudio({
      id: `disp-${seg.id}-${dispatchSeqRef.current++}`,
      reporterId: 'rep-live',
      reporterName: seg.speaker,
      location: 'Bengaluru Ingest Feed',
      timestamp: seg.timestamp,
      storyTag: currentFeed.shortName,
      summary: seg.text.slice(0, 52),
      textUpdate: seg.text,
      status: 'active',
    });
    showToast(`✓ Lower-Third queued in Display Studio for ${seg.speaker}`);
  };

  // Grounded Archive Citations for Broadcast Memory
  const archiveCitations = useMemo(() => {
    const records = [
      {
        id: 'rec-1',
        timestamp: 'Yesterday 17:45:10',
        speaker: 'Rohan Sengupta',
        source: 'State Finance Bureau',
        text: 'State Finance Department formally vetted the ₹15,611 Cr revised capital expenditure for Phase 3.',
        story: 'Namma Metro Phase 3',
      },
      {
        id: 'rec-2',
        timestamp: '14 Nov 11:20:00',
        speaker: 'Priya Swaminathan',
        source: 'Town Hall Special',
        text: 'Deputy CM D.K. Shivakumar announced the Silk Board flyover integration timeline at Town Hall.',
        story: 'Outer Ring Road Transit',
      },
      {
        id: 'rec-3',
        timestamp: '09 Nov 14:15:30',
        speaker: 'BMRCL Press Briefing',
        source: 'Metro Bhavan',
        text: 'Phase 3 will deploy driverless CBTC signaling with 6-coach trainsets under Make in India.',
        story: 'Signaling Procurement',
      },
    ];

    if (!memorySearchQuery.trim()) return records;
    const q = memorySearchQuery.toLowerCase();
    return records.filter(
      (r) =>
        r.text.toLowerCase().includes(q) ||
        r.speaker.toLowerCase().includes(q) ||
        r.story.toLowerCase().includes(q)
    );
  }, [memorySearchQuery]);

  // Current Display Studio Graphic Preview
  const previewAsset: GraphicAsset = graphicAssets[selectedGraphicIndex] || graphicAssets[0] || {
    id: 'asset-default',
    type: 'lower-third',
    headline: 'PRIYA SWAMINATHAN',
    subline: 'Chief Anchor — DD Karnataka Studio Desk',
    storyTag: 'Namma Metro Phase 3',
    category: 'Anchor ID',
    status: 'APPROVED',
    createdAt: '20:10:00',
    version: 1,
  };

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto select-none relative font-sans">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#101820] border border-[#167D78] text-[#F3F0E8] shadow-2xl text-xs font-medium animate-in fade-in slide-in-from-top-2">
          <CheckCircle2Icon size={16} className="text-[#E6A23C]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Preset Feeds Modal */}
      {isPresetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setIsPresetModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#FFFFFF] border border-[#D9D4C7] rounded-2xl p-5 space-y-4 shadow-2xl text-[#101820]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D9D4C7] pb-3">
              <div className="flex items-center gap-2">
                <SparklesIcon size={18} className="text-[#167D78]" />
                <h3 className="text-sm font-semibold text-[#101820]">
                  Select National / State Newsroom Ingest Feed
                </h3>
              </div>
              <button
                onClick={() => setIsPresetModalOpen(false)}
                className="text-[#78838D] hover:text-[#101820] p-1 rounded cursor-pointer"
              >
                <XIcon size={16} />
              </button>
            </div>

            <div className="space-y-2.5">
              {Object.values(DEMO_FEEDS).map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F3F0E8] border-[#167D78] ring-1 ring-[#167D78]'
                        : 'bg-[#FFFFFF] border-[#D9D4C7] hover:border-[#78838D]'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-sm font-semibold text-[#101820]">
                        {preset.name}
                      </span>
                      <span className="font-mono text-xs text-[#167D78] font-bold">
                        {Math.floor(preset.duration / 60)}m {preset.duration % 60}s
                      </span>
                    </div>
                    <p className="text-xs text-[#65717D] line-clamp-2">
                      {preset.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#D9D4C7] text-[11px] text-[#78838D] font-mono">
                      <span>Channel: {preset.channel.split(':')[0]}</span>
                      <span>•</span>
                      <span>{preset.segments.length} Diarized Segments</span>
                      <span>•</span>
                      <span>{preset.timedEvents.length} Timed Events</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Top Editorial Desk Masthead & Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-3 bg-[#FFFFFF] border border-[#D9D4C7] rounded-xl shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-[#101820] flex items-center justify-center text-[#F3F0E8] font-bold text-xs">
              <span className="text-[#E6A23C]">B</span>IQ
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-[#101820]">
                National Broadcast Command Desk
              </span>
              <span className="text-[11px] text-[#78838D] ml-2 hidden sm:inline">
                Doordarshan & Indian Newsroom Architecture
              </span>
            </div>
          </div>

          <div className="h-4 w-px bg-[#D9D4C7] hidden md:block" />

          {/* Ingest Selector */}
          <select
            value={selectedChannel}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedChannel(val);
              if (val.startsWith('DD-SDI-01')) handleSelectPreset('transit');
              else if (val.startsWith('DD-SDI-02')) handleSelectPreset('parliament');
              else if (val.startsWith('DD-SRT-03')) handleSelectPreset('weather');
            }}
            className="bg-[#F3F0E8] text-xs text-[#101820] font-medium border border-[#D9D4C7] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#167D78] cursor-pointer"
          >
            <option value="DD-SDI-01: Karnataka Desk (1080i50)">
              DD-SDI-01: Bengaluru Bureau (Metro Phase 3 Clearance)
            </option>
            <option value="DD-SDI-02: Sansad & Economy Feed (1080i50)">
              DD-SDI-02: Sansad & RBI Desk (Data Bill & Repo Rate)
            </option>
            <option value="DD-SRT-03: State Disaster Management Ingest">
              DD-SRT-03: Karnataka IMD Weather Alert (Yellow Alert)
            </option>
            {customAudioFileName && (
              <option value={`FILE: ${customAudioFileName}`}>
                FILE: {customAudioFileName}
              </option>
            )}
          </select>

          {/* Broadcast Status Badges */}
          {isDemoAudioLoaded ? (
            <Badge variant="saffron" size="sm">
              <StatusDot status="warning" size="sm" pulse={isPlaying} />
              ACTIVE BROADCAST FEED
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              FEED STANDBY
            </Badge>
          )}

          <Badge
            variant={connectionStatus === 'connected' ? 'teal' : 'neutral'}
            size="sm"
            title="FastAPI Newsroom Engine"
          >
            <StatusDot
              status={connectionStatus === 'connected' ? 'approved' : 'disconnected'}
              size="sm"
            />
            FASTAPI: {connectionStatus === 'connected' ? 'ONLINE' : 'STANDBY'}
          </Badge>
        </div>

        {/* Global Newsroom Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="saffron"
            size="sm"
            onClick={() => setIsPresetModalOpen(true)}
            icon={<SparklesIcon size={13} />}
          >
            Switch Story Preset
          </Button>

          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#FFFFFF] text-[#101820] border border-[#D9D4C7] hover:bg-[#F3EFE6] transition-colors shadow-2xs font-medium">
            <UploadIcon size={13} className="text-[#167D78]" />
            <span>Upload Audio</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <Button
            variant="ghost"
            size="sm"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={12} />}
            title="Test Backend Connection"
          >
            Probe API
          </Button>
        </div>
      </div>

      {/* ROW 1: PRIMARY FOCUS
          Zone A: LIVE BROADCAST INTELLIGENCE (8 COLS) + Zone B: STORY CONTEXT (4 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* =========================================================================
            ZONE A: LIVE BROADCAST INTELLIGENCE MONITOR & TRANSCRIPT (8 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl overflow-hidden border border-[#23313E] bg-[#101820] text-[#F3F0E8] shadow-md">
            {/* Monitor Header Strip */}
            <div className="px-4 py-2.5 bg-[#17222B] border-b border-[#23313E] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <RadioIcon size={16} className="text-[#C9423A]" />
                <span className="font-semibold text-xs text-[#F3F0E8] tracking-tight">
                  LIVE INTELLIGENCE MONITOR
                </span>
                <span className="text-[#78838D] text-xs">•</span>
                <span className="text-xs text-[#E6A23C] font-mono font-medium truncate max-w-xs">
                  {currentFeed.name}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#E6A23C] px-2 py-0.5 rounded bg-[#101820] border border-[#23313E]">
                  {formatTimecode(playbackTime)}
                </span>
                <button
                  onClick={() => onSelectModule('realtime-intelligence')}
                  className="flex items-center gap-1 text-[11px] font-mono text-[#8E98A0] hover:text-[#F3F0E8] cursor-pointer"
                  title="Expand to Full-Screen Live Intelligence"
                >
                  <span>Focus Module</span>
                  <ExternalLinkIcon size={11} />
                </button>
              </div>
            </div>

            {/* Monitor Screen Frame */}
            <div className="p-4 space-y-3">
              <div className="relative aspect-video w-full bg-[#0B0F14] border border-[#23313E] rounded-lg overflow-hidden flex flex-col justify-between p-3.5">
                {/* On-air bug & Telemetry */}
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/70 border border-[#23313E] text-[#F3F0E8]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPlaying ? 'bg-[#C9423A] animate-pulse' : 'bg-[#78838D]'
                      }`}
                    />
                    <span className="font-semibold">{isPlaying ? 'ON AIR' : 'STANDBY'}</span>
                  </div>
                  <div className="flex items-center gap-2 px-2.5 py-0.5 rounded bg-black/70 text-[#94A3B8]">
                    <span>DD-KARNATAKA SDI-01</span>
                    <span>•</span>
                    <span className="text-[#E6A23C]">
                      LATENCY: {isPlaying ? '14ms' : '0ms'}
                    </span>
                  </div>
                </div>

                {/* Animated Waveform Stage */}
                <div className="flex-1 flex flex-col items-center justify-center text-center p-2">
                  {isDemoAudioLoaded ? (
                    <div className="space-y-2 w-full max-w-sm flex flex-col items-center">
                      <canvas
                        ref={waveformCanvasRef}
                        width={300}
                        height={46}
                        className="rounded"
                      />
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#167D78]">
                        <span>WHISPER SPEECH DIARIZATION: ACTIVE</span>
                        {currentSegment && (
                          <span className="px-2 py-0.5 rounded bg-[#17222B] border border-[#23313E] text-[#E6A23C]">
                            {currentSegment.speaker} ({currentSegment.speakerRole})
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <RadioIcon size={28} className="mx-auto text-[#78838D]" />
                      <p className="text-xs text-[#8E98A0]">
                        Click Play or choose a Preset Feed to begin broadcast intelligence.
                      </p>
                    </div>
                  )}
                </div>

                {/* Player Controls Bar */}
                <div className="space-y-1.5 bg-black/80 p-2.5 rounded-lg border border-[#23313E]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#78838D]">
                      {formatTimecode(playbackTime)}
                    </span>
                    <input
                      type="range"
                      min="0"
                      max={feedDuration}
                      value={playbackTime}
                      onChange={(e) => seekTo(Number(e.target.value))}
                      disabled={!isDemoAudioLoaded}
                      className="w-full accent-[#167D78] cursor-pointer h-1.5"
                    />
                    <span className="font-mono text-[11px] text-[#78838D]">
                      {formatTimecode(feedDuration)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={togglePlay}
                        className="p-1.5 text-[#F3F0E8] hover:text-[#E6A23C] rounded bg-[#17222B] border border-[#23313E] cursor-pointer"
                        title={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                      </button>

                      <button
                        onClick={() => seekTo(0)}
                        className="p-1.5 text-[#94A3B8] hover:text-[#F3F0E8] rounded bg-[#17222B] border border-[#23313E] cursor-pointer"
                        title="Restart"
                      >
                        <RotateCcwIcon size={12} />
                      </button>

                      <button
                        onClick={() => seekTo(playbackTime - 10)}
                        className="px-2 py-0.5 text-[11px] font-mono text-[#94A3B8] hover:text-[#F3F0E8] rounded bg-[#17222B] border border-[#23313E] cursor-pointer"
                      >
                        -10s
                      </button>
                      <button
                        onClick={() => seekTo(playbackTime + 10)}
                        className="px-2 py-0.5 text-[11px] font-mono text-[#94A3B8] hover:text-[#F3F0E8] rounded bg-[#17222B] border border-[#23313E] cursor-pointer"
                      >
                        +10s
                      </button>

                      <span className="text-[11px] font-mono text-[#78838D]">Speed:</span>
                      {[1, 1.25].map((spd) => (
                        <button
                          key={spd}
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded cursor-pointer ${
                            playbackSpeed === spd
                              ? 'bg-[#167D78] text-white font-bold'
                              : 'text-[#94A3B8] hover:bg-[#17222B]'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          const next = !isSpeechSynthEnabled;
                          setIsSpeechSynthEnabled(next);
                          if (!next) broadcastAudioEngine.stopSpeech();
                        }}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                          isSpeechSynthEnabled
                            ? 'bg-[#167D78]/25 text-[#167D78] border-[#167D78]/50'
                            : 'bg-[#17222B] text-[#78838D] border-[#23313E]'
                        }`}
                      >
                        🔊 Voice: {isSpeechSynthEnabled ? 'ON' : 'OFF'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={toggleMute}
                          className="p-1 text-[#F3F0E8] hover:text-[#E6A23C] cursor-pointer"
                        >
                          {isMuted ? <VolumeXIcon size={13} /> : <Volume2Icon size={13} />}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setVolume(v);
                            broadcastAudioEngine.setVolume(v);
                          }}
                          className="w-14 accent-[#167D78] cursor-pointer h-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Diarized Transcript Container (Warm Light Surface Inside Desk) */}
              <div className="bg-[#FFFFFF] border border-[#D9D4C7] rounded-lg p-3 text-[#101820] space-y-2.5">
                <div className="flex items-center justify-between border-b border-[#D9D4C7] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#101820]">
                      Live Speech Transcript & Diarization
                    </span>
                    <span className="text-[11px] font-mono text-[#78838D]">
                      ({filteredTranscriptSegments.length} Segments)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAutoScroll(!autoScroll)}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        autoScroll
                          ? 'bg-[#167D78]/15 text-[#167D78] font-bold border border-[#167D78]/30'
                          : 'text-[#78838D] hover:bg-[#F3F0E8]'
                      }`}
                    >
                      AUTO-SCROLL: {autoScroll ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="Search speech segments or Indian newsmakers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      leftIcon={<SearchIcon size={13} />}
                    />
                  </div>
                  {selectedEntityFilter && (
                    <button
                      onClick={() => setSelectedEntityFilter(null)}
                      className="px-2 py-1 rounded bg-[#E6A23C]/15 border border-[#E6A23C]/30 text-[#96630E] text-[11px] font-mono cursor-pointer shrink-0"
                    >
                      {selectedEntityFilter} ✕
                    </button>
                  )}
                </div>

                {/* Transcript Scroll Container */}
                <div
                  ref={transcriptScrollRef}
                  className="max-h-56 overflow-y-auto space-y-2 pr-1 text-xs"
                >
                  {filteredTranscriptSegments.map((seg) => {
                    const isCurrent =
                      playbackTime >= seg.startSeconds && playbackTime <= seg.endSeconds;

                    return (
                      <div
                        key={seg.id}
                        data-segment-id={seg.id}
                        onClick={() => seekTo(seg.startSeconds)}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#FAF8F3] border-[#167D78] ring-1 ring-[#167D78]/40 shadow-xs'
                            : 'bg-[#FFFFFF] border-[#D9D4C7] hover:border-[#BFB6A4]'
                        }`}
                      >
                        <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#D9D4C7]/60 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-1.5 py-0.5 rounded font-bold ${
                                seg.speakerRole === 'anchor'
                                  ? 'bg-[#167D78]/15 text-[#167D78]'
                                  : seg.speakerRole === 'reporter'
                                  ? 'bg-[#E6A23C]/15 text-[#96630E]'
                                  : 'bg-[#78838D]/15 text-[#101820]'
                              }`}
                            >
                              {seg.speaker}
                            </span>
                            <span className="font-mono text-[#78838D]">
                              {seg.timestamp}
                            </span>
                            {isCurrent && (
                              <Badge variant="saffron" size="sm">
                                <StatusDot status="warning" size="sm" pulse />
                                ON AIR NOW
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSendToGraphic(seg);
                              }}
                              className="text-[10px] text-[#65717D] hover:text-[#167D78] px-1.5 py-0.5 rounded border border-[#D9D4C7] bg-[#FAF8F3] flex items-center gap-1 cursor-pointer"
                              title="Send to Display Studio as Lower-Third"
                            >
                              <TvIcon size={11} />
                              <span>To Graphic</span>
                            </button>
                          </div>
                        </div>

                        <p className="text-[#101820] leading-relaxed">
                          {seg.text}
                        </p>

                        <div className="flex flex-wrap items-center gap-1 pt-1.5">
                          {seg.entities.map((ent, i) => (
                            <button
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEntityFilter(ent.text);
                              }}
                              className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F3F0E8] border border-[#D9D4C7] text-[#167D78] hover:border-[#167D78] transition-colors cursor-pointer"
                            >
                              {ent.type}: {ent.text}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            ZONE B: SMART STORY CONTEXT (4 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="STORY & BROADCAST CONTEXT"
            subtitle="Narrative Delta & Timeline"
            badge={
              <Badge variant="saffron" size="sm">
                RESUMED AIRTIME
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('story-context')}
                className="text-[11px] font-mono text-[#65717D] hover:text-[#101820] flex items-center gap-1 cursor-pointer"
                title="Expand Story Context"
              >
                <span>Expand</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3.5 text-xs">
              {/* Active Story Headline */}
              <div className="p-3 rounded-lg bg-[#FAF8F3] border border-[#D9D4C7] space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#167D78] font-mono">
                  Primary News Dossier
                </span>
                <h4 className="text-sm font-serif font-bold text-[#101820] leading-snug">
                  Karnataka Cabinet Clears ₹15,611 Cr Namma Metro Phase 3 ORR Corridor
                </h4>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#78838D] font-mono">
                  <span>Airtime: 00:24:18</span>
                  <span>•</span>
                  <span>31 Stations</span>
                  <span>•</span>
                  <span>BMRCL</span>
                </div>
              </div>

              {/* 3-Phase Timeline: Progression -> Interruption -> Resumption */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#78838D]">
                  <span className="font-semibold text-[#101820]">STORY LIFECYCLE AXIS</span>
                  <span className="text-[#E6A23C]">Interrupted: 04m 12s</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px]">
                  <div className="p-2 rounded bg-[#FAF8F3] border border-[#D9D4C7]">
                    <span className="text-[#65717D] block font-bold">1. FLOOR DEBATE</span>
                    <span className="text-[10px] text-[#78838D]">10:30 - 10:48</span>
                  </div>
                  <div className="p-2 rounded bg-[#C9423A]/10 border border-[#C9423A]/40 text-[#C9423A]">
                    <span className="block font-bold">2. RAIN ALERT</span>
                    <span className="text-[10px]">10:48 - 10:52</span>
                  </div>
                  <div className="p-2 rounded bg-[#167D78]/15 border border-[#167D78]/40 text-[#167D78]">
                    <span className="block font-bold">3. RESUMED (11-0)</span>
                    <span className="text-[10px]">10:52 - Present</span>
                  </div>
                </div>
              </div>

              {/* Narrative Delta: Before vs During vs Resumption */}
              <div className="space-y-2 border-t border-[#D9D4C7] pt-2.5">
                <span className="text-[11px] font-bold text-[#101820] uppercase font-mono block">
                  Synthesized Narrative Delta
                </span>

                <div className="p-2.5 rounded bg-[#FAF8F3] border border-[#D9D4C7] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#65717D]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#78838D]" />
                    <span>BEFORE INTERRUPTION</span>
                  </div>
                  <p className="text-[#101820] text-xs leading-relaxed">
                    Initial coverage focused on contentious cabinet debate over central equity sharing and BMRCL revised DPR.
                  </p>
                </div>

                <div className="p-2.5 rounded bg-[#E6A23C]/10 border border-[#E6A23C]/30 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#96630E]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E6A23C]" />
                    <span>NEW INFO RECEIVED DURING BREAK</span>
                  </div>
                  <p className="text-[#101820] text-xs leading-relaxed">
                    Chief Minister signed side-letter rider guaranteeing zero private residential land acquisition along Phase 3A.
                  </p>
                </div>

                <div className="p-2.5 rounded bg-[#167D78]/10 border border-[#167D78]/30 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#167D78]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#167D78]" />
                    <span>RESUMPTION SYNTHESIS</span>
                  </div>
                  <p className="text-[#101820] text-xs leading-relaxed">
                    Full unanimous clearance confirmed. ORR Companies Association and BMRCL form joint implementation cell.
                  </p>
                </div>
              </div>

              {/* Verified Soundbite Quick Player */}
              <div className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#D9D4C7] flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[#101820] block">Anand Kulkarni (ORRCA)</span>
                  <span className="text-[11px] text-[#78838D]">"6.5L commuters benefit from ORR line"</span>
                </div>
                <button
                  onClick={() => seekTo(143)}
                  className="px-2.5 py-1 rounded bg-[#167D78] text-white text-xs font-semibold hover:bg-[#12635F] cursor-pointer flex items-center gap-1"
                >
                  <PlayIcon size={11} />
                  <span>0:22s</span>
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ROW 2: BOTTOM WORKSPACE
          Zone C: FIELD CONNECT (4 cols) | Zone D: DISPLAY STUDIO (4 cols) | Zone E: BROADCAST MEMORY (4 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-start">
        {/* =========================================================================
            ZONE C: FIELD CONNECT — TACTICAL DISPATCH MAP (4 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="FIELD-TO-STUDIO CONNECT"
            subtitle="Ground Dispatches & Live Links"
            badge={
              <Badge variant="teal" size="sm">
                4 REPORTERS ACTIVE
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('field-connect')}
                className="text-[11px] font-mono text-[#65717D] hover:text-[#101820] flex items-center gap-1 cursor-pointer"
                title="Expand Field Connect"
              >
                <span>Expand</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3">
              {/* Map Scope Switcher */}
              <div className="flex items-center justify-between">
                <div className="flex items-center p-0.5 rounded bg-[#F3F0E8] border border-[#D9D4C7] text-[11px] font-mono">
                  <button
                    onClick={() => setMapScope('bengaluru')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapScope === 'bengaluru'
                        ? 'bg-[#167D78] text-white font-bold'
                        : 'text-[#65717D]'
                    }`}
                  >
                    Bengaluru Sector
                  </button>
                  <button
                    onClick={() => setMapScope('national')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapScope === 'national'
                        ? 'bg-[#167D78] text-white font-bold'
                        : 'text-[#65717D]'
                    }`}
                  >
                    National Bureaus
                  </button>
                </div>

                <span className="text-[10px] text-[#78838D] font-mono">
                  GPS: 12.9716° N, 77.5946° E
                </span>
              </div>

              {/* Tactical Dark Coordinate Map */}
              <div className="relative aspect-[16/9] w-full rounded-lg bg-[#101820] border border-[#23313E] p-2 overflow-hidden flex flex-col justify-between">
                {/* Simulated Geographic Grid Overlay */}
                <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#167D78_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#78838D]">
                  <span>GRID: {mapScope === 'bengaluru' ? 'BLR-METRO-ZONE-4' : 'IND-NAT-CORRIDOR'}</span>
                  <span className="text-[#E6A23C]">LIVE TELEMETRY</span>
                </div>

                {/* Plotted Node Pins */}
                <div className="relative z-10 flex-1 flex items-center justify-around px-2">
                  {mapScope === 'bengaluru' ? (
                    <>
                      {/* Vidhana Soudha Pin */}
                      <button
                        onClick={() => setSelectedReporterId('rep-rohan')}
                        className={`flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105 ${
                          selectedReporterId === 'rep-rohan' ? 'scale-110' : ''
                        }`}
                      >
                        <div className="w-5 h-5 rounded-full bg-[#167D78] border-2 border-white flex items-center justify-center shadow-lg">
                          <MapPinIcon size={11} className="text-white" />
                        </div>
                        <span className="text-[9px] font-mono text-[#F3F0E8] bg-black/80 px-1 rounded">
                          Vidhana Soudha
                        </span>
                      </button>

                      {/* Bellandur Pin */}
                      <button
                        onClick={() => setSelectedReporterId('rep-ananya')}
                        className={`flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105 ${
                          selectedReporterId === 'rep-ananya' ? 'scale-110' : ''
                        }`}
                      >
                        <div className="w-5 h-5 rounded-full bg-[#E6A23C] border-2 border-white flex items-center justify-center shadow-lg">
                          <MapPinIcon size={11} className="text-[#101820]" />
                        </div>
                        <span className="text-[9px] font-mono text-[#F3F0E8] bg-black/80 px-1 rounded">
                          Bellandur ORR
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-5 h-5 rounded-full bg-[#167D78] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-white" />
                        </div>
                        <span className="text-[9px] font-mono text-[#F3F0E8] bg-black/80 px-1 rounded">
                          New Delhi Bureau
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-5 h-5 rounded-full bg-[#167D78] border-2 border-white flex items-center justify-center">
                          <MapPinIcon size={11} className="text-white" />
                        </div>
                        <span className="text-[9px] font-mono text-[#F3F0E8] bg-black/80 px-1 rounded">
                          Mumbai RBI Desk
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="relative z-10 text-[10px] font-mono text-[#78838D] flex justify-between">
                  <span>CORRESPONDENT: ROHAN SENGUPTA</span>
                  <span className="text-[#167D78]">SDI LINK LOCKED</span>
                </div>
              </div>

              {/* Ground Dispatches Stream */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {fieldDispatches.map((disp) => (
                  <div
                    key={disp.id}
                    className="p-2.5 rounded-lg border border-[#D9D4C7] bg-[#FAF8F3] hover:border-[#78838D] transition-colors text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#101820]">{disp.reporterName}</span>
                        <span className="text-[#78838D]">({disp.location.split('—')[0]})</span>
                      </div>
                      <span className="font-mono text-[10px] text-[#78838D]">{disp.timestamp}</span>
                    </div>

                    <p className="text-[#101820] text-xs leading-relaxed">
                      {disp.summary}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-[#D9D4C7]">
                      <button
                        onClick={() => {
                          pushDispatchToLive(disp);
                          showToast(`Injected ${disp.reporterName}'s dispatch into Live Stream`);
                        }}
                        className="text-[10px] text-[#167D78] hover:underline font-semibold cursor-pointer"
                      >
                        Push to Live Feed →
                      </button>

                      <button
                        onClick={() => {
                          sendDispatchToDisplayStudio(disp);
                          showToast(`Queued Lower-Third for ${disp.reporterName}`);
                        }}
                        className="text-[10px] text-[#78838D] hover:text-[#101820] cursor-pointer"
                      >
                        Send to Display Studio
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* =========================================================================
            ZONE D: DISPLAY STUDIO — 16:9 GRAPHICS WORKSPACE (4 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="INTELLIGENT DISPLAY STUDIO"
            subtitle="16:9 Broadcast Graphic Workspace"
            badge={
              <Badge variant="saffron" size="sm">
                {pendingApprovalsCount} PENDING
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('display-engine')}
                className="text-[11px] font-mono text-[#65717D] hover:text-[#101820] flex items-center gap-1 cursor-pointer"
                title="Expand Display Studio"
              >
                <span>Expand</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              {/* Graphic Preview Monitor */}
              <div className="relative aspect-[16/9] w-full rounded-lg bg-[#101820] border border-[#23313E] overflow-hidden flex flex-col justify-between p-2 text-[#F3F0E8]">
                {/* Title safe guides */}
                {showSafeAreas && (
                  <div className="absolute inset-2 border border-dashed border-[#78838D]/40 pointer-events-none">
                    <span className="absolute top-1 left-1 text-[8px] font-mono text-[#78838D]">
                      TITLE SAFE (80%)
                    </span>
                  </div>
                )}

                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono">
                  <span className="bg-black/60 px-1.5 py-0.2 rounded text-[#E6A23C]">
                    GRAPHIC PREVIEW CANVAS
                  </span>
                  <button
                    onClick={() => setShowSafeAreas(!showSafeAreas)}
                    className="text-[#78838D] hover:text-white cursor-pointer"
                  >
                    Safe Guides: {showSafeAreas ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Rendered Live Lower-Third Banner */}
                <div className="relative z-10 w-full mb-1">
                  <div className="bg-[#101820]/95 border-l-4 border-[#E6A23C] p-2 rounded shadow-2xl backdrop-blur-xs">
                    <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-[#E6A23C] mb-0.5 uppercase">
                      <span className="w-1.5 h-1.5 bg-[#C9423A] rounded-full animate-pulse" />
                      <span>{previewAsset.category}</span>
                      <span>•</span>
                      <span>{previewAsset.storyTag}</span>
                    </div>
                    <div className="text-xs font-serif font-bold text-[#F3F0E8] leading-tight truncate">
                      {previewAsset.headline}
                    </div>
                    <div className="text-[10px] text-[#8E98A0] font-sans truncate">
                      {previewAsset.subline}
                    </div>
                  </div>
                </div>
              </div>

              {/* Graphic Assets Queue */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#78838D]">
                  <span className="font-semibold text-[#101820]">GRAPHIC APPROVAL QUEUE</span>
                  <span>{graphicAssets.length} Assets</span>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {graphicAssets.slice(0, 3).map((asset, idx) => (
                    <div
                      key={asset.id}
                      onClick={() => setSelectedGraphicIndex(idx)}
                      className={`p-2 rounded border cursor-pointer transition-all ${
                        selectedGraphicIndex === idx
                          ? 'bg-[#FAF8F3] border-[#167D78] ring-1 ring-[#167D78]/30'
                          : 'bg-[#FFFFFF] border-[#D9D4C7] hover:border-[#78838D]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] pb-1">
                        <span className="font-bold text-[#101820] truncate max-w-[180px]">
                          {asset.headline}
                        </span>
                        <Badge
                          variant={asset.status === 'APPROVED' ? 'teal' : 'saffron'}
                          size="sm"
                        >
                          {asset.status}
                        </Badge>
                      </div>
                      <span className="text-[10px] text-[#78838D] block truncate">
                        {asset.subline}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Producer Review Actions */}
              <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#D9D4C7]">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    approveAssetForAir(previewAsset.id);
                    showToast(`Approved "${previewAsset.headline}" for live on-air broadcast`);
                  }}
                  className="w-full text-[10px]"
                >
                  Approve Air
                </Button>

                <Button
                  variant="warning"
                  size="sm"
                  onClick={() => {
                    requestAssetRevision(previewAsset.id, 'Verify headline numbers with BMRCL');
                    showToast(`Revision requested for "${previewAsset.headline}"`);
                  }}
                  className="w-full text-[10px]"
                >
                  Request Rev
                </Button>

                <Button
                  variant="alert"
                  size="sm"
                  onClick={() => {
                    rejectAsset(previewAsset.id);
                    showToast(`Rejected graphic asset`);
                  }}
                  className="w-full text-[10px]"
                >
                  Reject
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* =========================================================================
            ZONE E: BROADCAST MEMORY — ARCHIVES & CITATIONS (4 of 12 cols)
           ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="BROADCAST MEMORY"
            subtitle="Searchable Archives & Verified Citations"
            badge={
              <Badge variant="neutral" size="sm">
                GROUNDED
              </Badge>
            }
            actions={
              <button
                onClick={() => onSelectModule('broadcast-memory')}
                className="text-[11px] font-mono text-[#65717D] hover:text-[#101820] flex items-center gap-1 cursor-pointer"
                title="Expand Broadcast Memory"
              >
                <span>Expand</span>
                <ExternalLinkIcon size={11} />
              </button>
            }
          >
            <div className="space-y-3 text-xs">
              {/* Memory Search */}
              <Input
                placeholder="Search historical transcripts & BMRCL resolutions..."
                value={memorySearchQuery}
                onChange={(e) => setMemorySearchQuery(e.target.value)}
                leftIcon={<SearchIcon size={13} />}
              />

              {/* Grounded Verbatim Citations List */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {archiveCitations.map((citation) => (
                  <div
                    key={citation.id}
                    className="p-2.5 rounded-lg border border-[#D9D4C7] bg-[#FAF8F3] space-y-1 hover:border-[#167D78] transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#101820]">{citation.speaker}</span>
                        <span className="text-[#78838D]">({citation.source})</span>
                      </div>
                      <span className="font-mono text-[10px] text-[#78838D]">
                        {citation.timestamp}
                      </span>
                    </div>

                    <p className="text-[#101820] italic text-xs leading-relaxed">
                      "{citation.text}"
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-[#D9D4C7]/60 text-[10px] text-[#78838D] font-mono">
                      <span>Story: {citation.story}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`[${citation.timestamp}] ${citation.speaker}: "${citation.text}"`);
                          showToast('Copied grounded citation to clipboard');
                        }}
                        className="text-[#167D78] hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <CopyIcon size={10} />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Speaker Airtime Distribution Metric */}
              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9D4C7] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#78838D]">
                  <span className="font-bold text-[#101820]">SPEAKER AIRTIME SHARE</span>
                  <span>Active Session</span>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#101820]">Priya Swaminathan (Studio Anchor)</span>
                    <span className="font-mono text-[#167D78] font-bold">38%</span>
                  </div>
                  <div className="w-full bg-[#EAE5D9] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#167D78] h-full rounded-full" style={{ width: '38%' }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[#101820]">Rohan Sengupta (Vidhana Soudha)</span>
                    <span className="font-mono text-[#E6A23C] font-bold">32%</span>
                  </div>
                  <div className="w-full bg-[#EAE5D9] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#E6A23C] h-full rounded-full" style={{ width: '32%' }} />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
