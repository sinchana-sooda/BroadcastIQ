/**
 * BroadcastIQ - Domain Contracts for the 5 Official Modules
 */

// Module 1: Real-Time Broadcast Intelligence
export interface LiveFeedChannel {
  id: string;
  name: string;
  sourceType: 'sdi' | 'srt' | 'rtmp' | 'hls' | 'ndi';
  streamUrl?: string;
  status: 'active' | 'standby' | 'disconnected' | 'error';
  resolution?: string;
  frameRate?: number;
  sampleRate?: number;
}

export interface LiveTranscriptSegment {
  id: string;
  channelId: string;
  speaker?: string;
  text: string;
  timestamp: string;
  isFinal: boolean;
  confidence: number;
}

// Module 2: Smart Story & Broadcast Context
export interface StoryContextItem {
  id: string;
  headline: string;
  summary: string;
  keyTopics: string[];
  historicalContext: string[];
  updatedAt: string;
}

export interface StoryTimelinePoint {
  id: string;
  storyId: string;
  date: string;
  title: string;
  summary: string;
}

// Module 3: Field-to-Studio Connect
export interface FieldReporterConnection {
  id: string;
  reporterName: string;
  location: string;
  connectionType: 'cellular' | 'satellite' | 'broadband';
  status: 'live' | 'ready' | 'offline';
  latencyMs?: number;
  audioReturnActive: boolean;
}

export interface StudioCue {
  id: string;
  targetReporterId: string;
  message: string;
  sentAt: string;
  acknowledged: boolean;
}

// Module 4: Intelligent Broadcast Display Engine
export interface DisplayGraphicItem {
  id: string;
  type: 'lower-third' | 'ticker' | 'breaking-banner' | 'video-wall-slate';
  title: string;
  subtitle?: string;
  active: boolean;
  channelDestination: string;
  createdAt: string;
}

// Module 5: Broadcast Memory + Ask the Broadcast
export interface BroadcastMemoryArchiveItem {
  id: string;
  title: string;
  airDate: string;
  program: string;
  durationSeconds: number;
  snippet: string;
  relevanceScore?: number;
}

export interface AskBroadcastQuery {
  query: string;
  filters?: {
    dateRange?: [string, string];
    programName?: string;
  };
}

export interface AskBroadcastAnswer {
  query: string;
  answer: string;
  citations: {
    broadcastId: string;
    program: string;
    timestamp: string;
    segmentQuote: string;
  }[];
  timestamp: string;
}
