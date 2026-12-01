/**
 * BroadcastIQ - Five Official Core Modules + Unified Command Centre
 * Indian Broadcast Newsroom Specification
 */

export type ModuleId =
  | 'command-center'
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
    id: 'command-center',
    name: 'Command Centre',
    shortName: 'Overview',
    tagline: 'Unified Indian broadcast newsroom desk combining all five intelligence engines',
    description:
      'Master broadcast console displaying live intelligence, story progression, ground dispatches, graphics production, and memory archives.',
    iconName: 'LayoutGrid',
    badge: 'DESK',
  },
  {
    id: 'realtime-intelligence',
    name: 'Live Intelligence',
    shortName: 'Live Ingest',
    tagline: 'Real-time broadcast monitoring, speech transcription & event detection',
    description:
      'Real-time broadcast monitoring, speech recognition, entity extraction, and live newsroom intelligence.',
    iconName: 'Radio',
    badge: 'LIVE',
  },
  {
    id: 'story-context',
    name: 'Story Context',
    shortName: 'Story Context',
    tagline: 'Track developing stories, interruptions and resumption across broadcasts',
    description:
      'Visual narrative timeline tracking story progression, interruption durations, resumption points, and narrative changes.',
    iconName: 'Layers',
  },
  {
    id: 'field-connect',
    name: 'Field Connect',
    shortName: 'Field Connect',
    tagline: 'Connect ground reporters with the studio and organise field updates',
    description:
      'Geospatial tactical map of active correspondents, incident locations, and real-time dispatch streams with routing actions.',
    iconName: 'MapPin',
  },
  {
    id: 'display-engine',
    name: 'Display Studio',
    shortName: 'Display Studio',
    tagline: 'Create, preview and approve broadcast-ready graphics',
    description:
      'True 16:9 broadcast-safe graphics preview canvas, lower-third asset queue, and human-in-the-loop approval workflow.',
    iconName: 'Tv',
  },
  {
    id: 'broadcast-memory',
    name: 'Broadcast Memory',
    shortName: 'Broadcast Memory',
    tagline: 'Search historical broadcasts and retrieve evidence-backed information',
    description:
      'Search-first archival workspace retrieving grounded transcript evidence, soundbites, and contextual frequency analytics.',
    iconName: 'Database',
  },
];
