import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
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
  MicIcon,
  MicOffIcon,
  CopyIcon,
  CheckCircle2Icon,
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
    addLiveEvent,
    isDemoAudioLoaded,
    activePresetId,
    setActivePresetId,
    loadDemoAudioAndTranscript,
    resetDemoAudio,
    sendDispatchToDisplayStudio,
    setActiveModuleId,
  } = useBroadcastStore();

  // Active Demo Feed definition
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

  // Transcript Filters & Modes
  const [streamMode, setStreamMode] = useState<'LIVE_STREAM' | 'FULL_RUNDOWN'>('LIVE_STREAM');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityFilter, setSelectedEntityFilter] = useState<string | null>(null);
  const [speakerFilter, setSpeakerFilter] = useState<'ALL' | 'anchor' | 'reporter' | 'guest'>('ALL');
  const [autoScroll, setAutoScroll] = useState(true);

  // Event Stream Filters
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'BREAKING' | 'ENTITIES' | 'TOPICS'>('ALL');

  // Mic speech recognition state
  const [micTranscriptSegments, setMicTranscriptSegments] = useState<DemoSegment[]>([]);
  const [interimSpeechText, setInterimSpeechText] = useState('');

  // UI Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs
  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);
  const speechRecognitionRef = useRef<unknown>(null);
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
  const activeSegmentsSource = isMicIngestActive ? micTranscriptSegments : currentFeed.segments;

  const currentSegment = useMemo(() => {
    return activeSegmentsSource.find(
      (seg) => playbackTime >= seg.startSeconds && playbackTime <= seg.endSeconds
    );
  }, [activeSegmentsSource, playbackTime]);

  // Handle Speech Synthesis & Timed Events on Playback
  useEffect(() => {
    if (!isPlaying || !isDemoAudioLoaded || isMicIngestActive) return;

    // 1. Spoken Audio: Trigger when entering a new segment
    if (
      currentSegment &&
      currentSegment.id !== lastSpokenSegmentIdRef.current &&
      isSpeechSynthEnabled &&
      !isMuted
    ) {
      lastSpokenSegmentIdRef.current = currentSegment.id;
      broadcastAudioEngine.speakSegment(currentSegment.text, currentSegment.speakerRole);
    }

    // 2. Timed Events: Check if an event matches the current second
    const matchingEvent = currentFeed.timedEvents.find(
      (ev) => ev.timeSeconds === playbackTime
    );
    if (matchingEvent) {
      const alreadyPresent = liveEvents.some(
        (e) => e.title === matchingEvent.title && e.type === matchingEvent.type
      );
      if (!alreadyPresent) {
        addLiveEvent({
          type: matchingEvent.type,
          title: matchingEvent.title,
          description: matchingEvent.description,
          source: matchingEvent.source,
          priority: matchingEvent.priority,
          sentiment: matchingEvent.sentiment,
        });
      }
    }
  }, [
    isPlaying,
    isDemoAudioLoaded,
    playbackTime,
    currentSegment,
    isSpeechSynthEnabled,
    isMuted,
    isMicIngestActive,
    currentFeed.timedEvents,
    liveEvents,
    addLiveEvent,
  ]);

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
      const barCount = 38;
      const barWidth = width / barCount - 2;

      // Try getting real Web Audio frequency data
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
            // Calibrated dynamic simulation when speech synthesis is talking
            const speechPulse = currentSegment ? 0.65 : 0.2;
            normalizedAmp =
              Math.abs(Math.sin(syntheticPhase + i * 0.32)) * speechPulse + 0.1;
          }
        } else if (isMicIngestActive) {
          const rawFreq = freqData[i % freqData.length] || 0;
          normalizedAmp = Math.min(1.0, (rawFreq / 255) * 2.0 + 0.08);
        }

        const barHeight = Math.max(4, normalizedAmp * height);
        const y = (height - barHeight) / 2;

        if (isPlaying && isDemoAudioLoaded) {
          // Gradient fill
          const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
          grad.addColorStop(0, '#00E5FF');
          grad.addColorStop(1, '#14B8A6');
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = '#1E293B';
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

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    broadcastAudioEngine.setVolume(newVol);
    if (isMuted && newVol > 0) {
      setIsMuted(false);
      broadcastAudioEngine.setMuted(false);
    }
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

  const restartFeed = () => {
    seekTo(0);
    setIsPlaying(true);
    broadcastAudioEngine.startAmbientTone();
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

      showToast(`Audio File Ingested: ${file.name} (${Math.round(duration)}s)`);
    } catch {
      showToast('Could not load audio file. Supported formats: MP3, WAV, AAC');
    }
  };

  // Microphone Live Stream Handler (MIC-01)
  const toggleMicrophoneStream = async () => {
    if (isMicIngestActive) {
      broadcastAudioEngine.stopMicrophone();
      setIsMicIngestActive(false);
      if (speechRecognitionRef.current) {
        (speechRecognitionRef.current as { stop: () => void }).stop();
      }
      setSelectedChannel(currentFeed.channel);
      showToast('Microphone Stream Disconnected');
      return;
    }

    try {
      await broadcastAudioEngine.startMicrophone();
      setIsMicIngestActive(true);
      setSelectedChannel('MIC-01: Live Studio Microphone Ingestion');
      loadDemoAudioAndTranscript();
      setCustomAudioFileName(null);
      showToast('Microphone Ingest Active — Speech Engine Diarizing');

      // Attempt Browser Speech Recognition if supported
      const SpeechRecClass =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

      if (SpeechRecClass) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const recognition = new (SpeechRecClass as any)();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              const newSegment: DemoSegment = {
                id: `mic-${dispatchSeqRef.current++}`,
                speaker: 'Live Mic Presenter',
                speakerRole: 'anchor',
                startSeconds: playbackTime,
                endSeconds: playbackTime + 8,
                timestamp: new Date().toTimeString().slice(0, 8),
                text: transcript.trim(),
                keywords: ['Live Mic', 'Broadcast Input'],
                entities: [{ text: 'Live Presenter', type: 'PERSON' }],
              };
              setMicTranscriptSegments((prev) => [...prev, newSegment]);
              addLiveEvent({
                type: 'dispatch',
                title: 'Live Presenter Speech Recognized',
                description: transcript.trim().slice(0, 80),
                source: 'MIC-01 ASR Stream',
                priority: 'normal',
                sentiment: 'Neutral',
              });
            } else {
              interim += transcript;
            }
          }
          setInterimSpeechText(interim);
        };

        recognition.start();
        speechRecognitionRef.current = recognition;
      }
    } catch {
      showToast('Microphone permission required for MIC-01 ingestion.');
      setIsMicIngestActive(false);
    }
  };

  // Switching Presets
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
    return activeSegmentsSource.filter((seg) => {
      // Stream mode filter: in live stream, hide segments ahead of current playback time
      if (streamMode === 'LIVE_STREAM' && isDemoAudioLoaded) {
        if (seg.startSeconds > playbackTime + 2) return false;
      }

      // Speaker filter
      if (speakerFilter !== 'ALL' && seg.speakerRole !== speakerFilter) {
        return false;
      }

      // Entity filter
      if (
        selectedEntityFilter &&
        !seg.entities.some((e) => e.text.toLowerCase() === selectedEntityFilter.toLowerCase())
      ) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText = seg.text.toLowerCase().includes(q);
        const matchesSpeaker = seg.speaker.toLowerCase().includes(q);
        const matchesKeyword = seg.keywords.some((k) => k.toLowerCase().includes(q));
        if (!matchesText && !matchesSpeaker && !matchesKeyword) return false;
      }

      return true;
    });
  }, [
    activeSegmentsSource,
    streamMode,
    isDemoAudioLoaded,
    playbackTime,
    speakerFilter,
    selectedEntityFilter,
    searchQuery,
  ]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return liveEvents.filter((ev) => {
      if (activeFilter === 'BREAKING') return ev.type === 'breaking' || ev.priority === 'critical';
      if (activeFilter === 'ENTITIES') return ev.type === 'entity';
      if (activeFilter === 'TOPICS') return ev.type === 'topic';
      return true;
    });
  }, [liveEvents, activeFilter]);

  // Send Segment to Display Studio as Graphic
  const handleSendToGraphic = (seg: DemoSegment) => {
    sendDispatchToDisplayStudio({
      id: `disp-${seg.id}-${dispatchSeqRef.current++}`,
      reporterId: 'rep-live',
      reporterName: seg.speaker,
      location: 'Studio Desk / Ingest Feed',
      timestamp: seg.timestamp,
      storyTag: currentFeed.shortName,
      summary: seg.text.slice(0, 52),
      textUpdate: seg.text,
      status: 'active',
    });
    showToast(`✓ Lower-Third queued in Display Studio for ${seg.speaker}`);
  };

  // Copy Segment text
  const handleCopySegment = (seg: DemoSegment) => {
    navigator.clipboard.writeText(`[${seg.timestamp}] ${seg.speaker}: "${seg.text}"`);
    showToast(`Copied quote from ${seg.speaker} to clipboard`);
  };

  // Highlight helper for search
  const highlightSearch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-[#14B8A6]/30 text-[#00E5FF] px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto select-none relative">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#131A26] border border-[#14B8A6] text-[#F8FAFC] shadow-2xl text-xs font-medium animate-in fade-in slide-in-from-top-2">
          <CheckCircle2Icon size={16} className="text-[#00E5FF]" />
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
            className="w-full max-w-lg bg-[#131A26] border border-[#1E293B] rounded-2xl p-5 space-y-4 shadow-2xl animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div className="flex items-center gap-2">
                <SparklesIcon size={18} className="text-[#00E5FF]" />
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Select Newsroom Broadcast Preset Feed
                </h3>
              </div>
              <button
                onClick={() => setIsPresetModalOpen(false)}
                className="text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded cursor-pointer"
              >
                <XIcon size={16} />
              </button>
            </div>

            <div className="space-y-2.5">
              {Object.values(DEMO_FEEDS).map((preset) => {
                const isSelected = activePresetId === preset.id && !customAudioFileName && !isMicIngestActive;
                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#172033] border-[#14B8A6] ring-1 ring-[#14B8A6]/40'
                        : 'bg-[#172033]/60 border-[#1E293B] hover:border-[#334155]'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {preset.name}
                      </span>
                      <span className="font-mono text-xs text-[#00E5FF]">
                        {Math.floor(preset.duration / 60)}m {preset.duration % 60}s
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] line-clamp-2">
                      {preset.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#1E293B]/60 text-[11px] text-[#64748B] font-mono">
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

      {/* Editorial Ingest Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-2.5 bg-[#131A26] border border-[#1E293B] rounded-xl shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <RadioIcon size={18} className="text-[#00E5FF]" />
            <span className="text-sm font-semibold text-[#F8FAFC]">Live Ingest Stream</span>
          </div>

          {/* Ingest Channel Selector */}
          <select
            value={selectedChannel}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedChannel(val);
              if (val.startsWith('SDI-01')) handleSelectPreset('transit');
              else if (val.startsWith('SRT-01')) handleSelectPreset('flood');
              else if (val.startsWith('SDI-02')) handleSelectPreset('energy');
              else if (val.startsWith('MIC-01')) void toggleMicrophoneStream();
            }}
            className="bg-[#172033] text-xs text-[#F8FAFC] border border-[#1E293B] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#14B8A6] cursor-pointer"
          >
            <option value="SDI-01: Main Broadcast Feed (1080p59.94)">
              SDI-01: Main Broadcast (Transit Modernization)
            </option>
            <option value="SRT-01: Remote Live Feed Link (Low-Latency)">
              SRT-01: Remote Feed (Flash Flood Emergency)
            </option>
            <option value="SDI-02: Studio Floor Mic Return (Clean Audio)">
              SDI-02: Studio Desk (Clean Energy Storage)
            </option>
            <option value="MIC-01: Live Studio Microphone Ingestion">
              MIC-01: Live Presenter Microphone Ingest
            </option>
            {customAudioFileName && (
              <option value={`FILE: ${customAudioFileName}`}>
                FILE: {customAudioFileName}
              </option>
            )}
          </select>

          {/* Status Badges */}
          {isDemoAudioLoaded ? (
            <Badge variant="cyan" size="sm">
              <StatusDot status="cyan" size="sm" pulse={isPlaying} />
              {isMicIngestActive
                ? 'MIC STREAM ACTIVE'
                : customAudioFileName
                ? 'CUSTOM AUDIO LOADED'
                : 'DEMO INGEST ACTIVE'}
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              <StatusDot status="disconnected" size="sm" pulse={false} />
              FEED STANDBY
            </Badge>
          )}

          <Badge
            variant={
              connectionStatus === 'connected'
                ? 'approved'
                : connectionStatus === 'connecting'
                ? 'warning'
                : connectionStatus === 'error'
                ? 'critical'
                : 'neutral'
            }
            size="sm"
            title="FastAPI Backend Socket Link"
          >
            <StatusDot
              status={
                connectionStatus === 'connected'
                  ? 'approved'
                  : connectionStatus === 'connecting'
                  ? 'warning'
                  : connectionStatus === 'error'
                  ? 'critical'
                  : 'disconnected'
              }
              size="sm"
              pulse={connectionStatus === 'connecting'}
            />
            API: {connectionStatus.toUpperCase()}
          </Badge>
        </div>

        {/* Demo Ingest Actions & Intake */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Preset Selector Button */}
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsPresetModalOpen(true)}
            icon={<SparklesIcon size={13} />}
          >
            Preset Feeds
          </Button>

          {/* Microphone Ingest Button */}
          <Button
            variant={isMicIngestActive ? 'primary' : 'secondary'}
            size="sm"
            onClick={toggleMicrophoneStream}
            icon={isMicIngestActive ? <MicOffIcon size={13} /> : <MicIcon size={13} />}
          >
            {isMicIngestActive ? 'Stop Mic' : 'Live Mic Ingest'}
          </Button>

          {/* Upload Custom Audio File */}
          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#172033] text-[#F8FAFC] border border-[#1E293B] hover:bg-[#1E293B] transition-colors">
            <UploadIcon size={13} />
            <span>Upload Audio</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {isDemoAudioLoaded && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetDemoAudio();
                setIsPlaying(false);
                broadcastAudioEngine.stopAmbientTone();
                broadcastAudioEngine.stopSpeech();
                broadcastAudioEngine.stopCustomAudio();
                setCustomAudioFileName(null);
                setCustomAudioDuration(null);
                setIsMicIngestActive(false);
                setPlaybackTime(0);
                showToast('Feed Unloaded — Restored to Standby');
              }}
              icon={<RotateCcwIcon size={12} />}
            >
              Standby
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={12} />}
            title="Check FastAPI Ingest Socket"
          >
            Probe API
          </Button>
        </div>
      </div>

      {/* Main Command Center Grid: Primary Stage (7 cols) & Live Event Stream (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* A. PRIMARY STAGE (7 of 12 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Live Video / Audio Monitor Card */}
          <Card
            title="Program Audio / Video Monitor"
            subtitle={
              isMicIngestActive
                ? 'MIC-01 Real-Time Presenter Input'
                : customAudioFileName || currentFeed.name
            }
            badge={
              <span className="font-mono text-xs text-[#00E5FF] px-2 py-0.5 rounded bg-[#172033] border border-[#1E293B]">
                {formatTimecode(playbackTime)}
              </span>
            }
          >
            <div className="space-y-3">
              {/* Monitor Screen Frame */}
              <div className="relative aspect-video w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg overflow-hidden flex flex-col justify-between p-3.5">
                {/* On-air bug & Broadcast Telemetry */}
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/60 border border-[#1E293B] text-[#F8FAFC]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPlaying || isMicIngestActive
                          ? 'bg-[#EF4444] animate-pulse'
                          : 'bg-[#64748B]'
                      }`}
                    />
                    <span>{isPlaying || isMicIngestActive ? 'ON AIR' : 'STANDBY'}</span>
                  </div>
                  <div className="flex items-center gap-2 px-2 py-0.5 rounded bg-black/60 text-[#94A3B8]">
                    <span>48.0 kHz / 24-bit PCM</span>
                    <span>•</span>
                    <span className="text-[#00E5FF]">
                      LATENCY: {isMicIngestActive ? '12ms' : isPlaying ? '18ms' : '0ms'}
                    </span>
                  </div>
                </div>

                {/* Simulated Anchor Screen / Waveform Center */}
                <div className="flex-1 flex flex-col items-center justify-center text-center p-3">
                  {isDemoAudioLoaded ? (
                    <div className="space-y-2.5 w-full max-w-sm flex flex-col items-center">
                      <canvas
                        ref={waveformCanvasRef}
                        width={320}
                        height={52}
                        className="rounded"
                      />
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-[#14B8A6]">
                          SPEECH EXTRACTION: DIARIZATION ACTIVE
                        </span>
                        {currentSegment && (
                          <span className="px-2 py-0.5 rounded bg-[#172033] border border-[#1E293B] text-[#00E5FF]">
                            {currentSegment.speaker} ({currentSegment.speakerRole})
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <RadioIcon size={32} className="mx-auto text-[#64748B]" />
                      <p className="text-xs text-[#94A3B8]">
                        Awaiting broadcast feed. Click "Preset Feeds" or "Upload Audio" to ingest.
                      </p>
                    </div>
                  )}
                </div>

                {/* Audio Scrub Bar & Player Controls */}
                <div className="space-y-2 bg-black/75 p-2.5 rounded-lg border border-[#1E293B]/70">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {formatTimecode(playbackTime)}
                    </span>
                    <input
                      type="range"
                      min="0"
                      max={feedDuration}
                      value={playbackTime}
                      onChange={(e) => seekTo(Number(e.target.value))}
                      disabled={!isDemoAudioLoaded || isMicIngestActive}
                      className="w-full accent-[#00E5FF] cursor-pointer h-1.5"
                    />
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {formatTimecode(feedDuration)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-xs text-[#94A3B8] gap-2">
                    {/* Left Playback Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={togglePlay}
                        className="p-1.5 text-[#F8FAFC] hover:text-[#00E5FF] rounded bg-[#172033] border border-[#1E293B] cursor-pointer"
                        title={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                      </button>

                      <button
                        onClick={restartFeed}
                        className="p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] rounded bg-[#172033] border border-[#1E293B] cursor-pointer"
                        title="Restart from Beginning"
                      >
                        <RotateCcwIcon size={13} />
                      </button>

                      <button
                        onClick={() => seekTo(playbackTime - 10)}
                        className="px-2 py-1 text-[11px] font-mono text-[#94A3B8] hover:text-[#F8FAFC] rounded bg-[#172033] border border-[#1E293B] cursor-pointer"
                        title="Rewind 10 Seconds"
                      >
                        -10s
                      </button>

                      <button
                        onClick={() => seekTo(playbackTime + 10)}
                        className="px-2 py-1 text-[11px] font-mono text-[#94A3B8] hover:text-[#F8FAFC] rounded bg-[#172033] border border-[#1E293B] cursor-pointer"
                        title="Forward 10 Seconds"
                      >
                        +10s
                      </button>

                      {/* Speed selector */}
                      <div className="flex items-center gap-1 font-mono text-[11px] text-[#94A3B8]">
                        {[1, 1.25, 1.5].map((speed) => (
                          <button
                            key={speed}
                            onClick={() => setPlaybackSpeed(speed)}
                            className={`px-1.5 py-0.5 rounded cursor-pointer ${
                              playbackSpeed === speed
                                ? 'bg-[#14B8A6] text-[#0B0F17] font-bold'
                                : 'hover:bg-[#1E293B]'
                            }`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right Audio Output Controls */}
                    <div className="flex items-center gap-3">
                      {/* Speech Synth Voice Toggle */}
                      <button
                        onClick={() => {
                          const next = !isSpeechSynthEnabled;
                          setIsSpeechSynthEnabled(next);
                          if (!next) broadcastAudioEngine.stopSpeech();
                        }}
                        className={`text-[11px] px-2 py-0.5 rounded font-mono border transition-colors cursor-pointer ${
                          isSpeechSynthEnabled
                            ? 'bg-[#14B8A6]/20 text-[#00E5FF] border-[#14B8A6]/40'
                            : 'bg-[#172033] text-[#64748B] border-[#1E293B]'
                        }`}
                        title="Toggle Voice Audio Reading"
                      >
                        🔊 Voice Audio: {isSpeechSynthEnabled ? 'ON' : 'OFF'}
                      </button>

                      {/* Volume / Mute Slider */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={toggleMute}
                          className="p-1 text-[#F8FAFC] hover:text-[#00E5FF] cursor-pointer"
                          title={isMuted ? 'Unmute' : 'Mute'}
                        >
                          {isMuted ? <VolumeXIcon size={14} /> : <Volume2Icon size={14} />}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(Number(e.target.value))}
                          className="w-16 accent-[#00E5FF] cursor-pointer h-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Real-time Scrolling Transcript Container */}
          <Card
            title="Real-Time Speech Transcript"
            subtitle={
              isMicIngestActive
                ? 'MIC-01 Speech-To-Text Ingest'
                : isDemoAudioLoaded
                ? 'Whisper Diarized Live Stream'
                : 'Awaiting Speech Stream'
            }
            actions={
              <div className="flex items-center gap-2">
                {/* Mode toggle */}
                <div className="flex items-center p-0.5 rounded-lg bg-[#172033] border border-[#1E293B] text-[11px] font-mono">
                  <button
                    onClick={() => setStreamMode('LIVE_STREAM')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      streamMode === 'LIVE_STREAM'
                        ? 'bg-[#14B8A6] text-[#0B0F17] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Live Ingest
                  </button>
                  <button
                    onClick={() => setStreamMode('FULL_RUNDOWN')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      streamMode === 'FULL_RUNDOWN'
                        ? 'bg-[#14B8A6] text-[#0B0F17] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Full Rundown
                  </button>
                </div>

                {/* Auto Scroll toggle */}
                <button
                  onClick={() => setAutoScroll(!autoScroll)}
                  className={`text-xs px-2 py-1 rounded-md font-mono transition-colors cursor-pointer ${
                    autoScroll
                      ? 'bg-[#14B8A6]/20 text-[#00E5FF] border border-[#14B8A6]/30'
                      : 'text-[#94A3B8] hover:bg-[#172033]'
                  }`}
                >
                  AUTO-SCROLL: {autoScroll ? 'ON' : 'OFF'}
                </button>
              </div>
            }
          >
            <div className="space-y-3">
              {/* Search & Speaker Filter Toolbar */}
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="flex-1 w-full">
                  <Input
                    placeholder="Search transcript, speakers or keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    leftIcon={<SearchIcon size={14} />}
                  />
                </div>

                <div className="flex items-center gap-1 text-[11px] font-mono shrink-0">
                  <span className="text-[#64748B]">Speaker:</span>
                  {(['ALL', 'anchor', 'reporter', 'guest'] as const).map((role) => (
                    <button
                      key={role}
                      onClick={() => setSpeakerFilter(role)}
                      className={`px-2 py-1 rounded cursor-pointer uppercase ${
                        speakerFilter === role
                          ? 'bg-[#172033] text-[#00E5FF] border border-[#1E293B]'
                          : 'text-[#94A3B8] hover:bg-[#172033]'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Entity Filter Tag */}
              {selectedEntityFilter && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#172033] border border-[#14B8A6]/40 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[#94A3B8]">Filtering Entity:</span>
                    <span className="font-mono text-[#00E5FF] font-semibold">
                      {selectedEntityFilter}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedEntityFilter(null)}
                    className="text-[#94A3B8] hover:text-[#EF4444] text-[11px] font-mono cursor-pointer"
                  >
                    Clear Filter ✕
                  </button>
                </div>
              )}

              {/* Interim Speech Token Indicator (For Live Ingestion) */}
              {isMicIngestActive && interimSpeechText && (
                <div className="p-3 rounded-xl bg-[#172033]/80 border border-[#00E5FF]/40 text-xs animate-pulse">
                  <div className="flex items-center gap-2 text-[#00E5FF] font-mono mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-ping" />
                    <span>ASR STREAMING INTERIM SPEECH...</span>
                  </div>
                  <p className="text-[#F8FAFC] italic">"{interimSpeechText}"</p>
                </div>
              )}

              {/* Transcript Scroll Area */}
              <div
                ref={transcriptScrollRef}
                className="h-80 overflow-y-auto space-y-2.5 pr-1 font-sans text-sm"
              >
                {isDemoAudioLoaded ? (
                  filteredTranscriptSegments.length > 0 ? (
                    filteredTranscriptSegments.map((seg) => {
                      const isCurrent =
                        playbackTime >= seg.startSeconds && playbackTime <= seg.endSeconds;

                      return (
                        <div
                          key={seg.id}
                          data-segment-id={seg.id}
                          onClick={() => seekTo(seg.startSeconds)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                            isCurrent
                              ? 'bg-[#172033] border-[#00E5FF] ring-1 ring-[#00E5FF]/40 shadow-lg'
                              : 'bg-[#131A26] border-[#1E293B] hover:border-[#334155]'
                          }`}
                        >
                          {/* Segment Header */}
                          <div className="flex items-center justify-between text-xs pb-1.5 mb-1.5 border-b border-[#1E293B]/70">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded font-medium text-[11px] ${
                                  seg.speakerRole === 'anchor'
                                    ? 'bg-[#14B8A6]/15 text-[#14B8A6]'
                                    : seg.speakerRole === 'reporter'
                                    ? 'bg-[#00E5FF]/15 text-[#00E5FF]'
                                    : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                }`}
                              >
                                {seg.speaker}
                              </span>
                              <span className="text-[#64748B] text-[11px] font-mono">
                                {seg.timestamp}
                              </span>
                              {isCurrent && (
                                <Badge variant="cyan" size="sm">
                                  <StatusDot status="cyan" size="sm" pulse />
                                  ON AIR NOW
                                </Badge>
                              )}
                            </div>

                            {/* Action Buttons: To Graphic, Copy */}
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSendToGraphic(seg);
                                }}
                                className="text-[11px] text-[#94A3B8] hover:text-[#00E5FF] px-2 py-1 rounded bg-[#0B0F17] border border-[#1E293B] hover:border-[#00E5FF]/40 flex items-center gap-1 cursor-pointer"
                                title="Create Lower-Third in Display Studio"
                              >
                                <TvIcon size={12} />
                                <span>To Graphic</span>
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopySegment(seg);
                                }}
                                className="p-1 text-[#94A3B8] hover:text-[#F8FAFC] rounded bg-[#0B0F17] border border-[#1E293B] cursor-pointer"
                                title="Copy Quote"
                              >
                                <CopyIcon size={12} />
                              </button>
                            </div>
                          </div>

                          {/* Segment Spoken Text */}
                          <p className="text-[#F8FAFC] leading-relaxed text-sm">
                            {highlightSearch(seg.text, searchQuery)}
                          </p>

                          {/* Extracted Entities */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-2">
                            {seg.entities.map((ent, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEntityFilter(ent.text);
                                }}
                                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0B0F17] border border-[#1E293B] text-[#00E5FF] hover:border-[#00E5FF] transition-colors cursor-pointer"
                                title={`Filter by entity: ${ent.text}`}
                              >
                                {ent.type}: {ent.text}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-sm text-[#94A3B8] space-y-2">
                      <SearchIcon size={20} className="text-[#64748B]" />
                      <p>No transcript segments match the active filter.</p>
                      {selectedEntityFilter && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedEntityFilter(null)}
                        >
                          Clear Entity Filter
                        </Button>
                      )}
                    </div>
                  )
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-sm text-[#94A3B8] space-y-3">
                    <RadioIcon size={26} className="text-[#64748B]" />
                    <p className="max-w-sm">
                      No broadcast audio source currently connected.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleSelectPreset('transit')}
                      icon={<SparklesIcon size={13} />}
                    >
                      Load Newsroom Demo Feed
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
            title="Live Event & Entity Stream"
            subtitle={`${filteredEvents.length} detected events`}
            actions={
              <div className="flex items-center gap-1 text-[11px] font-mono">
                {(['ALL', 'BREAKING', 'ENTITIES', 'TOPICS'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      activeFilter === filter
                        ? 'bg-[#14B8A6] text-[#0B0F17] font-semibold'
                        : 'text-[#94A3B8] hover:bg-[#172033]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-[620px] overflow-y-auto space-y-2.5 pr-1 text-xs">
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    event.priority === 'critical'
                      ? 'bg-[#172033] border-[#EF4444]/50'
                      : 'bg-[#172033]/60 border-[#1E293B] hover:border-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#1E293B]/50 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold font-mono uppercase ${
                          event.type === 'breaking'
                            ? 'bg-[#EF4444]/20 text-[#EF4444]'
                            : event.type === 'entity'
                            ? 'bg-[#00E5FF]/20 text-[#00E5FF]'
                            : event.type === 'topic'
                            ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                            : 'bg-[#14B8A6]/20 text-[#14B8A6]'
                        }`}
                      >
                        {event.type}
                      </span>
                      <span className="text-[11px] text-[#64748B] font-mono">
                        {event.timestamp}
                      </span>
                    </div>

                    <span className="text-[10px] text-[#94A3B8] font-mono">
                      {event.source}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-[#F8FAFC]">
                    {event.title}
                  </h4>
                  <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="mt-2 pt-1.5 border-t border-[#1E293B]/40 flex items-center justify-between text-[11px] text-[#64748B]">
                    {event.sentiment && (
                      <span>
                        Sentiment: <span className="text-[#F8FAFC]">{event.sentiment}</span>
                      </span>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => {
                          sendDispatchToDisplayStudio({
                            id: `event-disp-${event.id}-${dispatchSeqRef.current++}`,
                            reporterId: 'rep-event',
                            reporterName: event.source,
                            location: 'Live Stream Intelligence',
                            timestamp: event.timestamp,
                            storyTag: currentFeed.shortName,
                            summary: event.title,
                            textUpdate: event.description,
                            status: event.priority === 'critical' ? 'critical' : 'active',
                          });
                          showToast(`✓ Breaking Banner queued for "${event.title}"`);
                        }}
                        className="text-[10px] text-[#94A3B8] hover:text-[#00E5FF] px-1.5 py-0.5 rounded bg-[#0B0F17] border border-[#1E293B] cursor-pointer flex items-center gap-1"
                        title="Send Event to Display Studio"
                      >
                        <TvIcon size={11} />
                        <span>To Graphic</span>
                      </button>

                      <button
                        onClick={() => setActiveModuleId('story-context')}
                        className="text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <LayersIcon size={11} />
                        <span>Track Story</span>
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
        title="Broadcast Rundown Timeline"
        subtitle={`Chronological Progression — ${currentFeed.name} (Click chapter to seek)`}
        badge={
          <span className="font-mono text-xs text-[#00E5FF]">
            {formatTimecode(playbackTime)} / {formatTimecode(feedDuration)}
          </span>
        }
      >
        <div className="space-y-3">
          {/* Time axis ruler */}
          <div className="flex justify-between text-[11px] font-mono text-[#64748B] px-1 border-b border-[#1E293B] pb-1">
            <span>00:00</span>
            <span>00:30</span>
            <span>01:00</span>
            <span>01:30</span>
            <span>02:00</span>
            <span>02:30</span>
          </div>

          {/* Interactive Timeline Blocks */}
          <div className="grid grid-cols-12 gap-2 min-h-14 bg-[#0B0F17] p-2 rounded-xl border border-[#1E293B] text-[11px]">
            {currentFeed.rundownChapters.map((chapter) => {
              const isActiveChapter =
                playbackTime >= chapter.startSeconds && playbackTime < chapter.endSeconds;

              return (
                <div
                  key={chapter.id}
                  onClick={() => seekTo(chapter.startSeconds)}
                  className={`col-span-3 lg:col-span-2 rounded-lg p-2 border flex flex-col justify-center transition-all cursor-pointer relative overflow-hidden ${
                    isActiveChapter
                      ? 'bg-[#172033] border-[#00E5FF] ring-1 ring-[#00E5FF]/40 text-[#F8FAFC]'
                      : 'bg-[#131A26] border-[#1E293B] text-[#94A3B8] hover:border-[#334155]'
                  }`}
                  title={`Seek to ${chapter.label} (${chapter.timeRange})`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-xs truncate">
                      {chapter.label}
                    </span>
                    {isActiveChapter && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-ping shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] text-[#64748B] font-mono mt-0.5">
                    {chapter.timeRange}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
};
