/**
 * BroadcastIQ - Five Official Core Modules
 */

export type ModuleId =
  | 'realtime-intelligence'
  | 'story-context'
  | 'field-connect'
  | 'display-engine'
  | 'broadcast-memory';

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  iconName: string;
  badge?: string;
}

export const BROADCAST_MODULES: ModuleDefinition[] = [
  {
    id: 'realtime-intelligence',
    name: 'Real-Time Broadcast Intelligence',
    shortName: 'Live Intelligence',
    tagline: 'Real-time broadcast monitoring, speech extraction & live telemetry',
    description:
      'Continuous monitoring of live ingest streams, real-time transcription, key entity tagging, and instant news desk cues.',
    iconName: 'Radio',
    badge: 'CORE',
  },
  {
    id: 'story-context',
    name: 'Smart Story & Broadcast Context',
    shortName: 'Story Context',
    tagline: 'Deep contextual background, historical links & narrative intelligence',
    description:
      'Automated background context aggregation, historical reporting timelines, and cross-story correlation for editorial anchors.',
    iconName: 'Sparkles',
  },
  {
    id: 'field-connect',
    name: 'Field-to-Studio Connect',
    shortName: 'Field Connect',
    tagline: 'Direct live reporter synchronization, low-latency cueing & intake',
    description:
      'Bidirectional live bridge connecting on-the-ground correspondents with the main control room rundown and teleprompter cues.',
    iconName: 'Video',
  },
  {
    id: 'display-engine',
    name: 'Intelligent Broadcast Display Engine',
    shortName: 'Display Engine',
    tagline: 'Dynamic on-air graphics orchestration, lower-thirds & video wall feed',
    description:
      'Automated lower-third generation, broadcast graphics orchestration, ticker data feeds, and studio video wall synchronization.',
    iconName: 'Monitor',
  },
  {
    id: 'broadcast-memory',
    name: 'Broadcast Memory + Ask the Broadcast',
    shortName: 'Broadcast Memory',
    tagline: 'Archival memory store & conversational newsroom query intelligence',
    description:
      'Semantic archive search across past broadcasts, transcripts, audio segments, and interactive newsroom knowledge query engine.',
    iconName: 'Archive',
  },
];
