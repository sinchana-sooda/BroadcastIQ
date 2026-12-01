/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { ModuleId } from '../types/modules.ts';
import type { ConnectionStatus } from '../types/system.ts';
import { useSystemStatus } from '../hooks/useSystemStatus.ts';

export interface LiveEventItem {
  id: string;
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
  storyTag: string;
  summary: string;
  textUpdate: string;
  audioDuration?: string;
  attachmentType?: 'photo' | 'video';
  status: 'active' | 'en-route' | 'critical';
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
}

export interface BroadcastStoreContextType {
  activeModuleId: ModuleId;
  setActiveModuleId: (id: ModuleId) => void;
  connectionStatus: ConnectionStatus;
  isCheckingStatus: boolean;
  refreshConnection: () => void;
  isCommandBarOpen: boolean;
  setIsCommandBarOpen: (open: boolean) => void;
  // Live Events & Ingest
  liveEvents: LiveEventItem[];
  addLiveEvent: (event: Omit<LiveEventItem, 'id' | 'timestamp'>) => void;
  isDemoAudioLoaded: boolean;
  activePresetId: string;
  setActivePresetId: (id: string) => void;
  loadDemoAudioAndTranscript: (presetId?: string) => void;
  resetDemoAudio: () => void;
  // Field Dispatches
  fieldDispatches: FieldDispatchItem[];
  pushDispatchToLive: (dispatch: FieldDispatchItem) => void;
  sendDispatchToDisplayStudio: (dispatch: FieldDispatchItem) => void;
  // Display Studio Assets
  graphicAssets: GraphicAsset[];
  selectedAssetId: string;
  setSelectedAssetId: (id: string) => void;
  approveAssetForAir: (id: string) => void;
  requestAssetRevision: (id: string, note?: string) => void;
  rejectAsset: (id: string) => void;
  updateAsset: (id: string, updates: Partial<GraphicAsset>) => void;
  // Counters
  pendingApprovalsCount: number;
  activeDispatchesCount: number;
}

const BroadcastStoreContext = createContext<BroadcastStoreContextType | null>(null);

// Initial realistic seed data for broadcast newsroom operations
const INITIAL_GRAPHIC_ASSETS: GraphicAsset[] = [
  {
    id: 'asset-1',
    type: 'lower-third',
    headline: 'PRIYA SWAMINATHAN',
    subline: 'Chief Anchor — DD Karnataka Studio Desk',
    storyTag: 'Namma Metro Phase 3',
    category: 'Anchor ID',
    status: 'APPROVED',
    createdAt: '20:10:00',
    version: 1,
    approvedBy: 'Director K. Sharma',
  },
  {
    id: 'asset-2',
    type: 'lower-third',
    headline: 'ROHAN SENGUPTA',
    subline: 'Reporting Live — Vidhana Soudha, Bengaluru',
    storyTag: 'Namma Metro Phase 3',
    category: 'Correspondent',
    status: 'PENDING',
    createdAt: '20:10:45',
    version: 1,
  },
  {
    id: 'asset-3',
    type: 'breaking-banner',
    headline: 'BREAKING: KARNATAKA CABINET CLEARS ₹15,611 CR ORR METRO',
    subline: '44.65 KM CORRIDOR: HEBBAL TO JP NAGAR VIA SILK BOARD',
    storyTag: 'Namma Metro Phase 3',
    category: 'Breaking News',
    status: 'PENDING',
    createdAt: '20:11:15',
    version: 2,
  },
  {
    id: 'asset-4',
    type: 'ticker',
    headline: 'SENSEX +482 PTS (82,140) | NIFTY 24,180 (+0.6%) | BENGALURU AIR QUALITY AQI 68 (SATISFACTORY) | GOLD ₹78,420/10G',
    subline: 'National News Wire Ticker Feed',
    storyTag: 'Station Automation',
    category: 'Ticker',
    status: 'ON-AIR',
    createdAt: '19:30:00',
    version: 1,
    approvedBy: 'Master Control Desk',
  },
];

const INITIAL_FIELD_DISPATCHES: FieldDispatchItem[] = [
  {
    id: 'disp-1',
    reporterId: 'rep-rohan',
    reporterName: 'Rohan Sengupta',
    location: 'Vidhana Soudha — North Steps, Bengaluru',
    timestamp: '20:10:15',
    storyTag: 'Namma Metro Phase 3',
    summary: 'Cabinet briefing concluded. BMRCL Managing Director briefing media.',
    textUpdate:
      'The ₹15,611 Cr revised DPR passed unanimously. Zero private land acquisition confirmed for Phase 3A stretch.',
    audioDuration: '0:32',
    status: 'active',
  },
  {
    id: 'disp-2',
    reporterId: 'rep-ananya',
    reporterName: 'Ananya Deshmukh',
    location: 'Bellandur / Ecospace Junction, Outer Ring Road',
    timestamp: '20:08:40',
    storyTag: 'Namma Metro Phase 3',
    summary: 'ORR traffic police testing synchronized signals at Kadubeesanahalli.',
    textUpdate:
      'High density traffic flow reported from Marathahalli to Silk Board. Commuter associations welcome the metro clearance.',
    attachmentType: 'photo',
    status: 'en-route',
  },
  {
    id: 'disp-3',
    reporterId: 'rep-vikram',
    reporterName: 'Vikram Malhotra',
    location: 'Parliament House, New Delhi',
    timestamp: '19:55:00',
    storyTag: 'National Infrastructure',
    summary: 'Urban Affairs Ministry acknowledges central equity clearance.',
    textUpdate:
      'Central cabinet note drafted for ₹3,400 Cr equity participation in Bengaluru Metro Phase 3.',
    status: 'active',
  },
];

const INITIAL_LIVE_EVENTS: LiveEventItem[] = [
  {
    id: 'ev-1',
    type: 'breaking',
    title: 'Karnataka Cabinet Clears Metro Phase 3',
    description: '₹15,611 Cr Outer Ring Road corridor approved from Hebbal to JP Nagar.',
    timestamp: '20:10:46',
    source: 'DD-SDI-01 Karnataka',
    priority: 'critical',
    sentiment: 'Urgent',
  },
  {
    id: 'ev-2',
    type: 'entity',
    title: 'Key Entity: Vidhana Soudha, Bengaluru',
    description: 'Rohan Sengupta live transmission confirmed from state cabinet bureau.',
    timestamp: '20:10:20',
    source: 'NER Pipeline',
    sentiment: 'Neutral',
  },
  {
    id: 'ev-3',
    type: 'topic',
    title: 'Topic Transition: Tech Corridor Transit',
    description: 'Live broadcast shifted from studio anchor desk to Vidhana Soudha cabinet briefing.',
    timestamp: '20:08:15',
    source: 'Topic Classifier',
    sentiment: 'Neutral',
  },
  {
    id: 'ev-4',
    type: 'stat',
    title: 'Extracted Figure: ₹15,611 Crore',
    description: 'Total capital investment for 44.65 km metro line and 31 elevated stations.',
    timestamp: '20:06:50',
    source: 'Speech Parser',
    sentiment: 'Positive',
  },
];

export function BroadcastStoreProvider({ children }: { children: ReactNode }) {
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('command-center');
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [isDemoAudioLoaded, setIsDemoAudioLoaded] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>('transit');
  const [liveEvents, setLiveEvents] = useState<LiveEventItem[]>(INITIAL_LIVE_EVENTS);
  const [fieldDispatches] = useState<FieldDispatchItem[]>(INITIAL_FIELD_DISPATCHES);
  const [graphicAssets, setGraphicAssets] = useState<GraphicAsset[]>(INITIAL_GRAPHIC_ASSETS);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('asset-2');

  const { engineState, isChecking, checkConnection } = useSystemStatus();

  // Keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addLiveEvent = (event: Omit<LiveEventItem, 'id' | 'timestamp'>) => {
    const newEvent: LiveEventItem = {
      ...event,
      id: `ev-${Date.now()}`,
      timestamp: new Date().toTimeString().slice(0, 8),
    };
    setLiveEvents((prev) => [newEvent, ...prev]);
  };

  const loadDemoAudioAndTranscript = (presetId?: string) => {
    const targetPreset = presetId || activePresetId || 'transit';
    setActivePresetId(targetPreset);
    setIsDemoAudioLoaded(true);

    const presetLabels: Record<string, string> = {
      transit: 'Transit Modernization Act ($4.2B Vote)',
      flood: 'Severe Weather: Flash Flood Emergency',
      energy: 'Clean Energy Grid Storage ($1.8B)',
    };

    addLiveEvent({
      type: 'summary',
      title: `Demo Stream Loaded: ${presetLabels[targetPreset] || targetPreset}`,
      description: 'Synchronized live transcript audio segments with speaker diarization active.',
      source: 'BroadcastIQ Ingest Simulator',
      sentiment: 'Neutral',
    });
  };

  const resetDemoAudio = () => {
    setIsDemoAudioLoaded(false);
  };

  const pushDispatchToLive = (dispatch: FieldDispatchItem) => {
    addLiveEvent({
      type: 'dispatch',
      title: `Field Update: ${dispatch.reporterName}`,
      description: `${dispatch.location}: ${dispatch.summary}`,
      source: 'Field-to-Studio Link',
      priority: dispatch.status === 'critical' ? 'critical' : 'normal',
      sentiment: dispatch.status === 'critical' ? 'Critical' : 'Neutral',
    });
    setActiveModuleId('realtime-intelligence');
  };

  const sendDispatchToDisplayStudio = (dispatch: FieldDispatchItem) => {
    const newAsset: GraphicAsset = {
      id: `asset-${Date.now()}`,
      type: 'lower-third',
      headline: dispatch.reporterName.toUpperCase(),
      subline: `${dispatch.location} — ${dispatch.summary.slice(0, 48)}`,
      storyTag: dispatch.storyTag,
      category: 'Field Reporter',
      status: 'PENDING',
      createdAt: new Date().toTimeString().slice(0, 8),
      version: 1,
    };
    setGraphicAssets((prev) => [newAsset, ...prev]);
    setSelectedAssetId(newAsset.id);
    setActiveModuleId('display-engine');
  };

  const approveAssetForAir = (id: string) => {
    setGraphicAssets((prev) =>
      prev.map((asset) =>
        asset.id === id
          ? { ...asset, status: 'APPROVED', approvedBy: 'Director (Studio)' }
          : asset
      )
    );
  };

  const requestAssetRevision = (id: string, note?: string) => {
    setGraphicAssets((prev) =>
      prev.map((asset) =>
        asset.id === id
          ? {
              ...asset,
              status: 'DRAFT',
              subline: note ? `${asset.subline} [REV: ${note}]` : asset.subline,
              version: asset.version + 1,
            }
          : asset
      )
    );
  };

  const rejectAsset = (id: string) => {
    setGraphicAssets((prev) => prev.filter((asset) => asset.id !== id));
  };

  const updateAsset = (id: string, updates: Partial<GraphicAsset>) => {
    setGraphicAssets((prev) =>
      prev.map((asset) => (asset.id === id ? { ...asset, ...updates } : asset))
    );
  };

  const pendingApprovalsCount = graphicAssets.filter(
    (a) => a.status === 'PENDING'
  ).length;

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
        selectedAssetId,
        setSelectedAssetId,
        approveAssetForAir,
        requestAssetRevision,
        rejectAsset,
        updateAsset,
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
