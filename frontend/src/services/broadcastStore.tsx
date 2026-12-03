/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type { ModuleId } from '../types/modules.ts';
import type { ConnectionStatus } from '../types/system.ts';
import { useSystemStatus } from '../hooks/useSystemStatus.ts';
import { useI18n } from '../i18n/I18nContext.tsx';
import { broadcastAudioEngine } from './audioEngine.ts';
import {
  DEMO_FEEDS,
  INITIAL_ARCHIVE_CORPUS,
  STORY_CONTEXT_RECORDS,
  type ArchiveEvidenceSnippet,
  type DemoFeedPreset,
  type DemoSegment,
} from '../data/demoFeeds.ts';

export interface LiveEventItem {
  id: string;
  presetId?: string;
  storyId?: string;
  timeSeconds?: number;
  type: 'breaking' | 'entity' | 'topic' | 'stat' | 'dispatch' | 'summary';
  title: string;
  description: string;
  timestamp: string;
  source: string;
  priority?: 'critical' | 'warning' | 'normal';
  details?: string;
  sentiment?: 'Neutral' | 'Urgent' | 'Positive' | 'Critical';
}

export interface FieldDispatchItem {
  id: string;
  reporterId: string;
  reporterName: string;
  location: string;
  timestamp: string;
  storyId?: string;
  storyTag: string;
  summary: string;
  textUpdate: string;
  audioDuration?: string;
  attachmentType?: 'photo' | 'video';
  status: 'active' | 'en-route' | 'critical';
  isSimulated?: boolean;
}

export interface GraphicAsset {
  id: string;
  type: 'lower-third' | 'breaking-banner' | 'ticker' | 'statistic' | 'location-card';
  headline: string;
  subline: string;
  storyTag: string;
  category: string;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'ON-AIR';
  createdAt: string;
  version: number;
  approvedBy?: string;
  sourcePresetId?: string;
  sourceTimeSeconds?: number;
}

export interface BroadcastStoreContextType {
  // Navigation & Global Palette
  activeModuleId: ModuleId;
  setActiveModuleId: (id: ModuleId) => void;
  connectionStatus: ConnectionStatus;
  isCheckingStatus: boolean;
  refreshConnection: () => void;
  isCommandBarOpen: boolean;
  setIsCommandBarOpen: (open: boolean) => void;

  // Global Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Unified Audio & Live Intelligence State
  activePresetId: string;
  setActivePresetId: (id: string) => void;
  currentFeed: DemoFeedPreset;
  isDemoAudioLoaded: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  playbackTime: number;
  feedDuration: number;
  playbackSpeed: number;
  isSpeechSynthEnabled: boolean;
  setIsSpeechSynthEnabled: (enabled: boolean) => void;
  customAudioFileName: string | null;
  isMicIngestActive: boolean;
  micTranscriptSegments: DemoSegment[];
  interimSpeechText: string;
  micStatusError: string | null;
  activeTranscriptSegments: DemoSegment[];
  currentSegment: DemoSegment | undefined;

  // Playback & Ingest Actions
  selectPresetFeed: (presetKey: string, autoStart?: boolean) => void;
  loadDemoAudioAndTranscript: (presetId?: string) => void;
  resetSession: () => void;
  togglePlay: () => void;
  seekTo: (seconds: number, durationOverride?: number) => void;
  restartFeed: () => void;
  toggleMute: () => void;
  setVolumeLevel: (vol: number) => void;
  setPlaybackSpeedLevel: (speed: number) => void;
  ingestCustomAudioFile: (file: File) => Promise<void>;
  toggleMicrophoneStream: () => Promise<void>;
  jumpToBroadcastMoment: (presetId: string, timeSeconds: number) => void;

  // Live Events
  liveEvents: LiveEventItem[];
  addLiveEvent: (event: Omit<LiveEventItem, 'id' | 'timestamp'>) => void;

  // Story Context
  activeStoryId: string;
  setActiveStoryId: (id: string) => void;
  openStoryContextForPreset: (presetId: string) => void;

  // Field Dispatches
  fieldDispatches: FieldDispatchItem[];
  addFieldDispatch: (
    dispatch: Omit<FieldDispatchItem, 'id' | 'timestamp' | 'isSimulated'>
  ) => FieldDispatchItem;
  pushDispatchToLive: (dispatch: FieldDispatchItem, navigate?: boolean) => void;
  sendDispatchToDisplayStudio: (
    dispatch: FieldDispatchItem,
    graphicType?: GraphicAsset['type'],
    navigate?: boolean
  ) => void;

  // Display Studio Assets
  graphicAssets: GraphicAsset[];
  selectedAssetId: string;
  setSelectedAssetId: (id: string) => void;
  createGraphicAsset: (asset: Omit<GraphicAsset, 'id' | 'createdAt' | 'version'>) => GraphicAsset;
  approveAssetForAir: (id: string) => void;
  takeAssetOnAir: (id: string) => void;
  requestAssetRevision: (id: string, note?: string) => void;
  rejectAsset: (id: string) => void;
  updateAsset: (id: string, updates: Partial<GraphicAsset>) => void;

  // Memory / Archive Corpus (Historical + Session Captured)
  memoryRecords: ArchiveEvidenceSnippet[];
  pendingApprovalsCount: number;
  activeDispatchesCount: number;
}

const BroadcastStoreContext = createContext<BroadcastStoreContextType | null>(null);

const INITIAL_GRAPHIC_ASSETS: GraphicAsset[] = [
  {
    id: 'asset-1',
    type: 'lower-third',
    headline: 'PRIYA SWAMINATHAN',
    subline: 'Senior News Anchor — National Broadcast Desk',
    storyTag: 'Namma Metro Phase 3',
    category: 'Anchor ID',
    status: 'APPROVED',
    createdAt: '20:10:00',
    version: 1,
    approvedBy: 'Producer Control',
    sourcePresetId: 'transit',
    sourceTimeSeconds: 0,
  },
  {
    id: 'asset-2',
    type: 'lower-third',
    headline: 'ROHAN SENGUPTA',
    subline: 'Reporting Live — Vidhana Soudha Press Gallery, Bengaluru',
    storyTag: 'Namma Metro Phase 3',
    category: 'Bureau Chief',
    status: 'PENDING',
    createdAt: '20:10:46',
    version: 1,
    sourcePresetId: 'transit',
    sourceTimeSeconds: 46,
  },
  {
    id: 'asset-3',
    type: 'breaking-banner',
    headline: 'BREAKING: KARNATAKA CABINET CLEARS ₹15,611 CR ORR METRO',
    subline: '44.65 KM CORRIDOR: HEBBAL TO JP NAGAR VIA SILK BOARD (31 STATIONS)',
    storyTag: 'Namma Metro Phase 3',
    category: 'Breaking News',
    status: 'PENDING',
    createdAt: '20:11:15',
    version: 2,
    sourcePresetId: 'transit',
    sourceTimeSeconds: 47,
  },
  {
    id: 'asset-4',
    type: 'statistic',
    headline: '₹15,611 CRORE CAPITAL OUTLAY',
    subline: '6.5 Lakh Daily Tech Commuters • 45% Estimated Congestion Cut',
    storyTag: 'Namma Metro Phase 3',
    category: 'Key Figure',
    status: 'APPROVED',
    createdAt: '20:11:45',
    version: 1,
    approvedBy: 'Editorial Desk',
    sourcePresetId: 'transit',
    sourceTimeSeconds: 143,
  },
  {
    id: 'asset-5',
    type: 'ticker',
    headline:
      'KARNATAKA CABINET CLEARS ₹15,611 CR NAMMA METRO PHASE 3 | LOK SABHA PASSES DATA SECURITY BILL | RBI HOLDS REPO RATE AT 6.50% | SENSEX 82,140 (+482 PTS) | IMD YELLOW ALERT FOR BENGALURU URBAN',
    subline: 'National Broadcast Ticker Feed',
    storyTag: 'National Ticker',
    category: 'News Ticker',
    status: 'ON-AIR',
    createdAt: '19:30:00',
    version: 1,
    approvedBy: 'Master Control',
  },
];

const INITIAL_FIELD_DISPATCHES: FieldDispatchItem[] = [
  {
    id: 'disp-1',
    reporterId: 'rep-rohan',
    reporterName: 'Rohan Sengupta',
    location: 'Vidhana Soudha — Press Gallery, Bengaluru',
    timestamp: '20:10:15',
    storyId: 'story-transit',
    storyTag: 'Namma Metro Phase 3',
    summary: 'Cabinet briefing concluded. Revised ₹15,611 Cr DPR approved 11-0.',
    textUpdate:
      'The ₹15,611 Cr revised DPR passed unanimously. Zero private residential acquisition confirmed along Phase 3A stretch.',
    audioDuration: '0:24',
    status: 'active',
    isSimulated: true,
  },
  {
    id: 'disp-2',
    reporterId: 'rep-ananya',
    reporterName: 'Ananya Deshmukh',
    location: 'Bellandur / Ecospace Junction, Outer Ring Road',
    timestamp: '20:08:40',
    storyId: 'story-weather',
    storyTag: 'Bengaluru Weather (KN/EN)',
    summary: 'BBMP dewatering pumps running near Ecospace; traffic diverted to Sarjapur Rd.',
    textUpdate:
      'High-capacity storm drain pumps operational at Ecospace service road as IMD warns of 75mm evening rain across Bengaluru East.',
    audioDuration: '0:19',
    attachmentType: 'photo',
    status: 'critical',
    isSimulated: true,
  },
  {
    id: 'disp-3',
    reporterId: 'rep-vikram',
    reporterName: 'Vikram Malhotra',
    location: 'Parliament House Media Enclosure, New Delhi',
    timestamp: '18:02:10',
    storyId: 'story-parliament',
    storyTag: 'Sansad & RBI Policy (HI/EN)',
    summary: 'Lok Sabha clears National Digital Infrastructure & Data Security Bill.',
    textUpdate:
      'Bill passed by voice vote following four-hour debate on sovereign cloud compliance and data fiduciary safeguards.',
    status: 'active',
    isSimulated: true,
  },
  {
    id: 'disp-4',
    reporterId: 'rep-deepak',
    reporterName: 'Deepak Narayanan',
    location: 'RBI Headquarters, Mint Road, Mumbai',
    timestamp: '18:01:30',
    storyId: 'story-parliament',
    storyTag: 'Sansad & RBI Policy (HI/EN)',
    summary: 'RBI Monetary Policy Committee keeps repo rate unchanged at 6.50%.',
    textUpdate:
      'Governor Shaktikanta Das affirms 7.2% FY26 GDP estimate; BSE Sensex closes +482 points at 82,140.',
    status: 'en-route',
    isSimulated: true,
  },
];

const INITIAL_LIVE_EVENTS: LiveEventItem[] = [
  {
    id: 'ev-init-1',
    presetId: 'transit',
    storyId: 'story-transit',
    timeSeconds: 47,
    type: 'breaking',
    title: 'BREAKING: Karnataka Cabinet Clears ₹15,611 Cr Metro Phase 3',
    description: '44.65 km Outer Ring Road corridor approved from Hebbal to JP Nagar via Silk Board.',
    timestamp: '20:10:47',
    source: 'DD-SDI-01 Karnataka (Demo)',
    priority: 'critical',
    sentiment: 'Urgent',
  },
  {
    id: 'ev-init-2',
    presetId: 'transit',
    storyId: 'story-transit',
    timeSeconds: 86,
    type: 'entity',
    title: 'Regional Quote (kn-IN): BMRCL Confirms Zero Displacement',
    description: 'Kannada statement logged from Metro Bhavan technical briefing.',
    timestamp: '20:11:26',
    source: 'Regional ASR Stream (Demo)',
    priority: 'warning',
    sentiment: 'Neutral',
  },
  {
    id: 'ev-init-3',
    presetId: 'transit',
    storyId: 'story-transit',
    timeSeconds: 143,
    type: 'stat',
    title: 'Extracted Figure: 6.5 Lakh Daily Commuters | 45% Time Cut',
    description: 'ORRCA President Anand Kulkarni cites projected relief along Marathahalli-Silk Board stretch.',
    timestamp: '20:12:23',
    source: 'Entity Extractor (Demo)',
    sentiment: 'Positive',
  },
];

export function BroadcastStoreProvider({ children }: { children: ReactNode }) {
  const { asrLanguage } = useI18n();
  const { engineState, isChecking, checkConnection } = useSystemStatus();

  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('command-center');
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Feed & Story State (Start cleanly loaded with Demo Feed ready to play for effortless review!)
  const [activePresetId, setActivePresetId] = useState<string>('transit');
  const [activeStoryId, setActiveStoryId] = useState<string>('story-transit');
  const [isDemoAudioLoaded, setIsDemoAudioLoaded] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.85);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [customAudioFileName, setCustomAudioFileName] = useState<string | null>(null);
  const [customAudioDuration, setCustomAudioDuration] = useState<number | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isSpeechSynthEnabled, setIsSpeechSynthEnabled] = useState<boolean>(true);

  // Mic Ingest State
  const [isMicIngestActive, setIsMicIngestActive] = useState<boolean>(false);
  const [micTranscriptSegments, setMicTranscriptSegments] = useState<DemoSegment[]>([]);
  const [interimSpeechText, setInterimSpeechText] = useState<string>('');
  const [micStatusError, setMicStatusError] = useState<string | null>(null);

  // Cross-module Entities
  const [liveEvents, setLiveEvents] = useState<LiveEventItem[]>(INITIAL_LIVE_EVENTS);
  const [fieldDispatches, setFieldDispatches] =
    useState<FieldDispatchItem[]>(INITIAL_FIELD_DISPATCHES);
  const [graphicAssets, setGraphicAssets] = useState<GraphicAsset[]>(INITIAL_GRAPHIC_ASSETS);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('asset-2');

  // Refs for deterministic IDs & side-effect guards
  const idSeqRef = useRef<number>(100);
  const toastTimerRef = useRef<number | null>(null);
  const lastSpokenSegmentIdRef = useRef<string | null>(null);
  const firedTimedEventIdsRef = useRef<Set<string>>(new Set());
  const speechRecognitionRef = useRef<{ stop: () => void } | null>(null);
  const playbackTimeRef = useRef<number>(0);

  const currentFeed = useMemo(
    () => DEMO_FEEDS[activePresetId] || DEMO_FEEDS.transit,
    [activePresetId]
  );

  const feedDuration = customAudioDuration ?? (currentFeed.duration || 175);

  const activeTranscriptSegments = useMemo(() => {
    if (isMicIngestActive) return micTranscriptSegments;
    if (customAudioFileName) return [];
    return currentFeed.segments;
  }, [isMicIngestActive, micTranscriptSegments, customAudioFileName, currentFeed.segments]);

  const currentSegment = useMemo(() => {
    return activeTranscriptSegments.find(
      (seg) => playbackTime >= seg.startSeconds && playbackTime <= seg.endSeconds
    );
  }, [activeTranscriptSegments, playbackTime]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Keep playbackTimeRef synchronized
  useEffect(() => {
    playbackTimeRef.current = playbackTime;
  }, [playbackTime]);

  const addLiveEvent = useCallback((event: Omit<LiveEventItem, 'id' | 'timestamp'>) => {
    const nextId = `ev-${idSeqRef.current++}`;
    const timestamp = new Date().toTimeString().slice(0, 8);
    setLiveEvents((prev) => [{ ...event, id: nextId, timestamp }, ...prev]);
  }, []);

  // Synchronized Playback Engine (Audio Time / Demo Ticker + Speech Synth + Timed Events)
  useEffect(() => {
    if (!isPlaying || !isDemoAudioLoaded) return;

    const intervalMs = Math.max(250, Math.round(1000 / playbackSpeed));
    const timer = window.setInterval(() => {
      setPlaybackTime((prev) => {
        let nextTime = prev + 1;

        if (customAudioFileName) {
          const realAudioTime = broadcastAudioEngine.getCustomAudioCurrentTime();
          if (realAudioTime !== null) {
            nextTime = realAudioTime;
          }
        }

        if (nextTime >= feedDuration) {
          setIsPlaying(false);
          broadcastAudioEngine.stopAmbientTone();
          broadcastAudioEngine.stopSpeech();
          if (customAudioFileName) {
            broadcastAudioEngine.pauseCustomAudio();
          }
          return feedDuration;
        }

        // Trigger speech synthesis & timed events for demo feeds
        if (!customAudioFileName && !isMicIngestActive) {
          const seg = currentFeed.segments.find(
            (s) => nextTime >= s.startSeconds && nextTime <= s.endSeconds
          );
          if (
            seg &&
            seg.id !== lastSpokenSegmentIdRef.current &&
            isSpeechSynthEnabled &&
            !isMuted
          ) {
            lastSpokenSegmentIdRef.current = seg.id;
            broadcastAudioEngine.speakSegment(seg.text, seg.speakerRole, seg.originalLanguage);
          }

          const timed = currentFeed.timedEvents.find(
            (ev) => ev.timeSeconds <= nextTime && ev.timeSeconds >= prev
          );
          if (timed && !firedTimedEventIdsRef.current.has(timed.id)) {
            firedTimedEventIdsRef.current.add(timed.id);
            const evId = `ev-timed-${timed.id}-${idSeqRef.current++}`;
            const timestamp = new Date().toTimeString().slice(0, 8);
            setLiveEvents((existing) => {
              if (existing.some((e) => e.title === timed.title)) return existing;
              return [
                {
                  id: evId,
                  presetId: currentFeed.id,
                  storyId: currentFeed.storyId,
                  timeSeconds: timed.timeSeconds,
                  type: timed.type,
                  title: timed.title,
                  description: timed.description,
                  timestamp,
                  source: timed.source,
                  priority: timed.priority,
                  sentiment: timed.sentiment,
                },
                ...existing,
              ];
            });
          }
        }

        return nextTime;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    isDemoAudioLoaded,
    playbackSpeed,
    feedDuration,
    customAudioFileName,
    isMicIngestActive,
    currentFeed,
    isSpeechSynthEnabled,
    isMuted,
  ]);

  const stopAllAudio = useCallback(() => {
    setIsPlaying(false);
    broadcastAudioEngine.stopSpeech();
    broadcastAudioEngine.stopAmbientTone();
    broadcastAudioEngine.pauseCustomAudio();
  }, []);

  const loadDemoAudioAndTranscript = useCallback(
    (presetId?: string) => {
      const targetPreset = presetId && DEMO_FEEDS[presetId] ? presetId : activePresetId || 'transit';
      const feed = DEMO_FEEDS[targetPreset];
      setActivePresetId(targetPreset);
      setActiveStoryId(feed.storyId);
      setIsDemoAudioLoaded(true);
    },
    [activePresetId]
  );

  const selectPresetFeed = useCallback(
    (presetKey: string, autoStart = false) => {
      const preset = DEMO_FEEDS[presetKey] || DEMO_FEEDS.transit;
      stopAllAudio();
      broadcastAudioEngine.stopCustomAudio();
      if (isMicIngestActive) {
        broadcastAudioEngine.stopMicrophone();
        speechRecognitionRef.current?.stop();
        setIsMicIngestActive(false);
      }

      setCustomAudioFileName(null);
      setCustomAudioDuration(null);
      setPlaybackTime(0);
      lastSpokenSegmentIdRef.current = null;
      firedTimedEventIdsRef.current.clear();

      setActivePresetId(preset.id);
      setActiveStoryId(preset.storyId);
      setIsDemoAudioLoaded(true);

      addLiveEvent({
        presetId: preset.id,
        storyId: preset.storyId,
        timeSeconds: 0,
        type: 'summary',
        title: `Demo Bulletin Loaded: ${preset.shortName}`,
        description: preset.description,
        source: 'BroadcastIQ Scripted Demo',
        sentiment: 'Neutral',
      });

      if (autoStart) {
        setIsPlaying(true);
        broadcastAudioEngine.startAmbientTone();
        const firstSeg = preset.segments[0];
        if (firstSeg && isSpeechSynthEnabled && !isMuted) {
          lastSpokenSegmentIdRef.current = firstSeg.id;
          broadcastAudioEngine.speakSegment(
            firstSeg.text,
            firstSeg.speakerRole,
            firstSeg.originalLanguage
          );
        }
      }

      showToast(`Loaded demo feed: ${preset.shortName}`);
    },
    [stopAllAudio, isMicIngestActive, addLiveEvent, isSpeechSynthEnabled, isMuted, showToast]
  );

  const resetSession = useCallback(() => {
    stopAllAudio();
    broadcastAudioEngine.stopCustomAudio();
    if (isMicIngestActive) {
      broadcastAudioEngine.stopMicrophone();
      speechRecognitionRef.current?.stop();
      setIsMicIngestActive(false);
    }
    setCustomAudioFileName(null);
    setCustomAudioDuration(null);
    setMicTranscriptSegments([]);
    setInterimSpeechText('');
    setMicStatusError(null);
    setPlaybackTime(0);
    lastSpokenSegmentIdRef.current = null;
    firedTimedEventIdsRef.current.clear();
    setPlaybackSpeed(1);
    broadcastAudioEngine.setCustomAudioPlaybackRate(1);
    // Restore the initial demo session exactly as first launched:
    // transit bulletin loaded (paused), initial stories, events, dispatches and graphics.
    setActivePresetId('transit');
    setActiveStoryId('story-transit');
    setIsDemoAudioLoaded(true);
    setIsPlaying(false);
    setLiveEvents(INITIAL_LIVE_EVENTS);
    setFieldDispatches(INITIAL_FIELD_DISPATCHES);
    setGraphicAssets(INITIAL_GRAPHIC_ASSETS);
    setSelectedAssetId('asset-2');
    showToast('Session reset — initial demo bulletin and production queue restored.');
  }, [stopAllAudio, isMicIngestActive, showToast]);

  const togglePlay = useCallback(() => {
    if (!isDemoAudioLoaded) {
      loadDemoAudioAndTranscript();
    }

    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);

    if (nextPlaying) {
      broadcastAudioEngine.startAmbientTone();
      if (customAudioFileName) {
        broadcastAudioEngine.playCustomAudio();
      } else if (currentSegment && isSpeechSynthEnabled && !isMuted) {
        lastSpokenSegmentIdRef.current = currentSegment.id;
        broadcastAudioEngine.speakSegment(
          currentSegment.text,
          currentSegment.speakerRole,
          currentSegment.originalLanguage
        );
      }
    } else {
      broadcastAudioEngine.stopAmbientTone();
      broadcastAudioEngine.stopSpeech();
      if (customAudioFileName) {
        broadcastAudioEngine.pauseCustomAudio();
      }
    }
  }, [
    isDemoAudioLoaded,
    loadDemoAudioAndTranscript,
    isPlaying,
    customAudioFileName,
    currentSegment,
    isSpeechSynthEnabled,
    isMuted,
  ]);

  const seekTo = useCallback(
    (seconds: number, durationOverride?: number) => {
      const maxDuration = durationOverride ?? feedDuration;
      const clamped = Math.max(0, Math.min(maxDuration, seconds));
      setPlaybackTime(clamped);
      lastSpokenSegmentIdRef.current = null;
      broadcastAudioEngine.stopSpeech();

      if (customAudioFileName) {
        broadcastAudioEngine.seekCustomAudio(clamped);
      } else if (isPlaying && isSpeechSynthEnabled && !isMuted) {
        const seg = currentFeed.segments.find(
          (s) => clamped >= s.startSeconds && clamped <= s.endSeconds
        );
        if (seg) {
          lastSpokenSegmentIdRef.current = seg.id;
          broadcastAudioEngine.speakSegment(seg.text, seg.speakerRole, seg.originalLanguage);
        }
      }
    },
    [feedDuration, customAudioFileName, isPlaying, isSpeechSynthEnabled, isMuted, currentFeed.segments]
  );

  const restartFeed = useCallback(() => {
    firedTimedEventIdsRef.current.clear();
    seekTo(0);
    setIsDemoAudioLoaded(true);
    setIsPlaying(true);
    broadcastAudioEngine.startAmbientTone();
    if (customAudioFileName) {
      broadcastAudioEngine.playCustomAudio();
    }
  }, [seekTo, customAudioFileName]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      broadcastAudioEngine.setMuted(next);
      return next;
    });
  }, []);

  const setVolumeLevel = useCallback(
    (vol: number) => {
      setVolume(vol);
      broadcastAudioEngine.setVolume(vol);
      if (isMuted && vol > 0) {
        setIsMuted(false);
        broadcastAudioEngine.setMuted(false);
      }
    },
    [isMuted]
  );

  const setPlaybackSpeedLevel = useCallback((speed: number) => {
    setPlaybackSpeed(speed);
    broadcastAudioEngine.setCustomAudioPlaybackRate(speed);
  }, []);

  const ingestCustomAudioFile = useCallback(
    async (file: File) => {
      stopAllAudio();
      if (isMicIngestActive) {
        broadcastAudioEngine.stopMicrophone();
        speechRecognitionRef.current?.stop();
        setIsMicIngestActive(false);
      }

      try {
        const duration = await broadcastAudioEngine.loadCustomAudioFile(file);
        setCustomAudioFileName(file.name);
        setCustomAudioDuration(Math.max(1, Math.round(duration)));
        setPlaybackTime(0);
        setIsDemoAudioLoaded(true);
        setIsPlaying(true);
        broadcastAudioEngine.playCustomAudio();

        addLiveEvent({
          timeSeconds: 0,
          type: 'summary',
          title: `Local Audio Loaded: ${file.name}`,
          description: `Duration ${Math.round(duration)}s. Audio waveform & seek active (automated file transcription requires FastAPI Whisper backend).`,
          source: 'Local File Ingest',
          sentiment: 'Neutral',
        });

        showToast(`Audio loaded: ${file.name} (${Math.round(duration)}s)`);
      } catch {
        showToast('Unable to decode audio file. Please use MP3, WAV, OGG, or M4A.');
      }
    },
    [stopAllAudio, isMicIngestActive, addLiveEvent, showToast]
  );

  const toggleMicrophoneStream = useCallback(async () => {
    if (isMicIngestActive) {
      broadcastAudioEngine.stopMicrophone();
      speechRecognitionRef.current?.stop();
      speechRecognitionRef.current = null;
      setIsMicIngestActive(false);
      setInterimSpeechText('');
      showToast('Live microphone stream stopped.');
      return;
    }

    stopAllAudio();
    broadcastAudioEngine.stopCustomAudio();
    setCustomAudioFileName(null);
    setCustomAudioDuration(null);
    setMicStatusError(null);

    try {
      await broadcastAudioEngine.startMicrophone();
      setIsMicIngestActive(true);
      setIsDemoAudioLoaded(true);
      setPlaybackTime(0);

      const SpeechRecClass =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

      if (!SpeechRecClass) {
        setMicStatusError(
          'Browser Web Speech API is not supported here. Audio waveform is live, but automatic speech-to-text requires Chrome/Edge or the FastAPI backend.'
        );
        showToast('Microphone active (waveform only — Web Speech API unavailable in this browser).');
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRecClass as any)();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = asrLanguage;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            const currentSec = playbackTimeRef.current;
            const cleanText = transcript.trim();
            if (!cleanText) continue;

            const newSegment: DemoSegment = {
              id: `mic-${idSeqRef.current++}`,
              speaker: 'Studio Mic Input',
              speakerRole: 'anchor',
              originalLanguage: asrLanguage,
              startSeconds: currentSec,
              endSeconds: currentSec + 6,
              timestamp: new Date().toTimeString().slice(0, 8),
              text: cleanText,
              keywords: ['Live Mic', asrLanguage],
              entities: [{ text: asrLanguage, type: 'TECH' }],
            };
            setPlaybackTime(currentSec + 6);
            setMicTranscriptSegments((prev) => [...prev, newSegment]);
            addLiveEvent({
              timeSeconds: currentSec,
              type: 'dispatch',
              title: `Live Speech Recognized (${asrLanguage})`,
              description: cleanText.slice(0, 120),
              source: 'Browser Web Speech API',
              priority: 'normal',
              sentiment: 'Neutral',
            });
          } else {
            interim += transcript;
          }
        }
        setInterimSpeechText(interim);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (err: any) => {
        const errorCode = err?.error || 'unknown';
        if (errorCode === 'language-not-supported') {
          setMicStatusError(
            `Speech recognition for "${asrLanguage}" is not supported by this browser/OS speech service.`
          );
        } else if (errorCode === 'not-allowed') {
          setMicStatusError('Microphone permission denied by browser settings.');
        } else if (errorCode !== 'no-speech' && errorCode !== 'aborted') {
          setMicStatusError(`Browser Speech Recognition error: ${errorCode}`);
        }
      };

      recognition.start();
      speechRecognitionRef.current = recognition;
      showToast(`Live Mic ASR started (${asrLanguage})`);
    } catch {
      setMicStatusError('Microphone permission is required for live audio capture.');
      setIsMicIngestActive(false);
      showToast('Could not access microphone.');
    }
  }, [isMicIngestActive, stopAllAudio, asrLanguage, addLiveEvent, showToast]);

  const jumpToBroadcastMoment = useCallback(
    (presetId: string, timeSeconds: number) => {
      const targetFeed = DEMO_FEEDS[presetId];
      if (targetFeed && presetId !== activePresetId) {
        selectPresetFeed(presetId, false);
      } else {
        setIsDemoAudioLoaded(true);
      }
      setActiveModuleId('realtime-intelligence');
      // Seek against the TARGET feed duration. Using the previous feed's duration
      // (via the stale seekTo closure) would clamp incorrectly after a preset switch.
      const targetDuration = targetFeed?.duration ?? feedDuration;
      seekTo(timeSeconds, targetDuration);
      showToast(`Jumped to ${targetFeed?.shortName || 'broadcast'} @ ${timeSeconds}s`);
    },
    [activePresetId, selectPresetFeed, seekTo, feedDuration, showToast]
  );

  const openStoryContextForPreset = useCallback((presetId: string) => {
    const matched = Object.values(STORY_CONTEXT_RECORDS).find((s) => s.presetId === presetId);
    if (matched) {
      setActiveStoryId(matched.id);
    }
    setActiveModuleId('story-context');
  }, []);

  const addFieldDispatch = useCallback(
    (dispatch: Omit<FieldDispatchItem, 'id' | 'timestamp' | 'isSimulated'>): FieldDispatchItem => {
      const created: FieldDispatchItem = {
        ...dispatch,
        id: `disp-${idSeqRef.current++}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        isSimulated: true,
      };
      setFieldDispatches((prev) => [created, ...prev]);
      showToast(`Simulated dispatch logged from ${created.reporterName}`);
      return created;
    },
    [showToast]
  );

  const pushDispatchToLive = useCallback(
    (dispatch: FieldDispatchItem, navigate = false) => {
      addLiveEvent({
        presetId: activePresetId,
        storyId: dispatch.storyId || activeStoryId,
        timeSeconds: playbackTimeRef.current,
        type: 'dispatch',
        title: `Field Dispatch: ${dispatch.reporterName}`,
        description: `${dispatch.location} — ${dispatch.summary}`,
        source: 'Field Connect (Demo)',
        priority: dispatch.status === 'critical' ? 'critical' : 'normal',
        sentiment: dispatch.status === 'critical' ? 'Critical' : 'Neutral',
      });
      showToast(`Pushed ${dispatch.reporterName}'s dispatch to Live Intelligence`);
      if (navigate) {
        setActiveModuleId('realtime-intelligence');
      }
    },
    [addLiveEvent, activePresetId, activeStoryId, showToast]
  );

  const createGraphicAsset = useCallback(
    (asset: Omit<GraphicAsset, 'id' | 'createdAt' | 'version'>): GraphicAsset => {
      const created: GraphicAsset = {
        ...asset,
        id: `asset-${idSeqRef.current++}`,
        createdAt: new Date().toTimeString().slice(0, 8),
        version: 1,
      };
      setGraphicAssets((prev) => [created, ...prev]);
      setSelectedAssetId(created.id);
      return created;
    },
    []
  );

  const sendDispatchToDisplayStudio = useCallback(
    (
      dispatch: FieldDispatchItem,
      graphicType?: GraphicAsset['type'],
      navigate = true
    ) => {
      const resolvedType: GraphicAsset['type'] =
        graphicType || (dispatch.status === 'critical' ? 'breaking-banner' : 'lower-third');

      createGraphicAsset({
        type: resolvedType,
        headline:
          resolvedType === 'breaking-banner'
            ? dispatch.summary.toUpperCase()
            : dispatch.reporterName.toUpperCase(),
        subline:
          resolvedType === 'breaking-banner'
            ? `${dispatch.location} — ${dispatch.textUpdate.slice(0, 80)}`
            : `${dispatch.location} — ${dispatch.summary.slice(0, 65)}`,
        storyTag: dispatch.storyTag,
        category:
          resolvedType === 'breaking-banner'
            ? 'Breaking News'
            : resolvedType === 'statistic'
              ? 'Key Figure'
              : 'Correspondent / Quote',
        status: 'PENDING',
        sourcePresetId: activePresetId,
        sourceTimeSeconds: playbackTimeRef.current,
      });

      showToast(`Graphic queued in Display Studio for ${dispatch.reporterName}`);
      if (navigate) {
        setActiveModuleId('display-engine');
      }
    },
    [createGraphicAsset, activePresetId, showToast]
  );

  const approveAssetForAir = useCallback(
    (id: string) => {
      setGraphicAssets((prev) =>
        prev.map((asset) =>
          asset.id === id
            ? { ...asset, status: 'APPROVED', approvedBy: 'Newsroom Producer' }
            : asset
        )
      );
      showToast('Graphic approved and ready for air.');
    },
    [showToast]
  );

  const takeAssetOnAir = useCallback(
    (id: string) => {
      setGraphicAssets((prev) => {
        const target = prev.find((a) => a.id === id);
        if (!target) return prev;
        return prev.map((asset) => {
          if (asset.id === id) {
            return { ...asset, status: 'ON-AIR', approvedBy: asset.approvedBy || 'Director PGM' };
          }
          // Only one ticker or non-ticker graphic of the same slot should hold ON-AIR simultaneously
          if (asset.status === 'ON-AIR' && (asset.type === 'ticker') === (target.type === 'ticker')) {
            return { ...asset, status: 'APPROVED' };
          }
          return asset;
        });
      });
      showToast('Graphic taken ON-AIR on Program Bus.');
    },
    [showToast]
  );

  const requestAssetRevision = useCallback(
    (id: string, note?: string) => {
      setGraphicAssets((prev) =>
        prev.map((asset) =>
          asset.id === id
            ? {
                ...asset,
                status: 'DRAFT',
                subline: note ? `${asset.subline.split(' [REV:')[0]} [REV: ${note}]` : asset.subline,
                version: asset.version + 1,
              }
            : asset
        )
      );
      showToast('Graphic returned to Draft for revision.');
    },
    [showToast]
  );

  const rejectAsset = useCallback(
    (id: string) => {
      setGraphicAssets((prev) => {
        const next = prev.filter((asset) => asset.id !== id);
        if (selectedAssetId === id && next[0]) {
          setSelectedAssetId(next[0].id);
        }
        return next;
      });
      showToast('Graphic removed from production queue.');
    },
    [selectedAssetId, showToast]
  );

  const updateAsset = useCallback((id: string, updates: Partial<GraphicAsset>) => {
    setGraphicAssets((prev) => {
      const exists = prev.some((a) => a.id === id);
      if (!exists) return prev;
      return prev.map((asset) => (asset.id === id ? { ...asset, ...updates } : asset));
    });
  }, []);

  // Build combined Broadcast Memory corpus: Historical Demo Corpus + Live Session Captured Segments
  const memoryRecords: ArchiveEvidenceSnippet[] = useMemo(() => {
    const sessionSnippets: ArchiveEvidenceSnippet[] = micTranscriptSegments.map((seg, idx) => ({
      id: `session-mic-${seg.id}`,
      storyId: activeStoryId,
      presetId: activePresetId,
      seekSeconds: seg.startSeconds,
      speaker: seg.speaker,
      speakerRole: `Live Mic (${seg.originalLanguage})`,
      channel: 'MIC-01 Live Capture',
      date: 'Current Session',
      daysAgo: 0,
      timestamp: `${seg.timestamp} IST`,
      transcriptRef: `SES-MIC-${idx + 1}`,
      audioDuration: '0:06',
      language: seg.originalLanguage,
      text: seg.text,
      highlightWords: seg.keywords,
      type: 'session',
    }));

    const playedDemoSnippets: ArchiveEvidenceSnippet[] =
      isDemoAudioLoaded && !customAudioFileName && !isMicIngestActive
        ? currentFeed.segments
            .filter((seg) => seg.startSeconds <= playbackTime)
            .map((seg) => ({
              id: `session-feed-${currentFeed.id}-${seg.id}`,
              storyId: currentFeed.storyId,
              presetId: currentFeed.id,
              seekSeconds: seg.startSeconds,
              speaker: seg.speaker,
              speakerRole:
                seg.speakerRole === 'anchor'
                  ? 'Studio Anchor'
                  : seg.speakerRole === 'reporter'
                    ? 'Field Reporter'
                    : 'Guest / Official',
              channel: currentFeed.channel.split(':')[0],
              date: 'Current Session',
              daysAgo: 0,
              timestamp: `${seg.timestamp} IST`,
              transcriptRef: `SES-${currentFeed.id.toUpperCase()}-${seg.id}`,
              audioDuration: `0:${Math.max(8, seg.endSeconds - seg.startSeconds)}`,
              language: seg.originalLanguage,
              text: seg.text,
              englishTranslation: seg.englishTranslation,
              highlightWords: seg.keywords,
              type: 'session',
            }))
        : [];

    return [...sessionSnippets.reverse(), ...playedDemoSnippets.reverse(), ...INITIAL_ARCHIVE_CORPUS];
  }, [
    micTranscriptSegments,
    activeStoryId,
    activePresetId,
    isDemoAudioLoaded,
    customAudioFileName,
    isMicIngestActive,
    currentFeed,
    playbackTime,
  ]);

  const pendingApprovalsCount = graphicAssets.filter((a) => a.status === 'PENDING').length;
  const activeDispatchesCount = fieldDispatches.filter(
    (d) => d.status === 'active' || d.status === 'critical'
  ).length;

  return (
    <BroadcastStoreContext.Provider
      value={{
        activeModuleId,
        setActiveModuleId,
        connectionStatus: engineState.status,
        isCheckingStatus: isChecking,
        refreshConnection: checkConnection,
        isCommandBarOpen,
        setIsCommandBarOpen,
        toastMessage,
        showToast,
        activePresetId,
        setActivePresetId,
        currentFeed,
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
        isMicIngestActive,
        micTranscriptSegments,
        interimSpeechText,
        micStatusError,
        activeTranscriptSegments,
        currentSegment,
        selectPresetFeed,
        loadDemoAudioAndTranscript,
        resetSession,
        togglePlay,
        seekTo,
        restartFeed,
        toggleMute,
        setVolumeLevel,
        setPlaybackSpeedLevel,
        ingestCustomAudioFile,
        toggleMicrophoneStream,
        jumpToBroadcastMoment,
        liveEvents,
        addLiveEvent,
        activeStoryId,
        setActiveStoryId,
        openStoryContextForPreset,
        fieldDispatches,
        addFieldDispatch,
        pushDispatchToLive,
        sendDispatchToDisplayStudio,
        graphicAssets,
        selectedAssetId,
        setSelectedAssetId,
        createGraphicAsset,
        approveAssetForAir,
        takeAssetOnAir,
        requestAssetRevision,
        rejectAsset,
        updateAsset,
        memoryRecords,
        pendingApprovalsCount,
        activeDispatchesCount,
      }}
    >
      {children}
    </BroadcastStoreContext.Provider>
  );
}

export function useBroadcastStore(): BroadcastStoreContextType {
  const context = useContext(BroadcastStoreContext);
  if (!context) {
    throw new Error('useBroadcastStore must be used within a BroadcastStoreProvider');
  }
  return context;
}
