/**
 * BroadcastIQ - FastAPI Domain Service Stubs for the 5 Core Modules
 * These methods are prepared for immediate connection once the FastAPI backend is online.
 */

import { apiClient } from './api.ts';
import type { ApiResponse } from '../types/api.ts';
import type {
  LiveFeedChannel,
  LiveTranscriptSegment,
  StoryContextItem,
  FieldReporterConnection,
  StudioCue,
  DisplayGraphicItem,
  BroadcastMemoryArchiveItem,
  AskBroadcastQuery,
  AskBroadcastAnswer,
} from '../types/broadcast.ts';

export const broadcastService = {
  // Module 1: Real-Time Broadcast Intelligence
  async getLiveChannels(): Promise<ApiResponse<LiveFeedChannel[]>> {
    return apiClient.get<LiveFeedChannel[]>('/broadcast/channels');
  },

  async getRecentTranscripts(channelId?: string): Promise<ApiResponse<LiveTranscriptSegment[]>> {
    const query = channelId ? `?channel_id=${channelId}` : '';
    return apiClient.get<LiveTranscriptSegment[]>(`/broadcast/transcripts${query}`);
  },

  // Module 2: Smart Story & Broadcast Context
  async getStoryContexts(): Promise<ApiResponse<StoryContextItem[]>> {
    return apiClient.get<StoryContextItem[]>('/stories/context');
  },

  async getStoryById(id: string): Promise<ApiResponse<StoryContextItem>> {
    return apiClient.get<StoryContextItem>(`/stories/${id}`);
  },

  // Module 3: Field-to-Studio Connect
  async getFieldReporters(): Promise<ApiResponse<FieldReporterConnection[]>> {
    return apiClient.get<FieldReporterConnection[]>('/field/reporters');
  },

  async sendStudioCue(cue: Omit<StudioCue, 'id' | 'sentAt' | 'acknowledged'>): Promise<ApiResponse<StudioCue>> {
    return apiClient.post<StudioCue>('/field/cues', cue);
  },

  // Module 4: Intelligent Broadcast Display Engine
  async getDisplayGraphics(): Promise<ApiResponse<DisplayGraphicItem[]>> {
    return apiClient.get<DisplayGraphicItem[]>('/display/graphics');
  },

  async toggleGraphicActive(id: string, active: boolean): Promise<ApiResponse<DisplayGraphicItem>> {
    return apiClient.post<DisplayGraphicItem>(`/display/graphics/${id}/toggle`, { active });
  },

  // Module 5: Broadcast Memory + Ask the Broadcast
  async searchMemory(query: string): Promise<ApiResponse<BroadcastMemoryArchiveItem[]>> {
    return apiClient.get<BroadcastMemoryArchiveItem[]>(`/memory/search?q=${encodeURIComponent(query)}`);
  },

  async askBroadcast(payload: AskBroadcastQuery): Promise<ApiResponse<AskBroadcastAnswer>> {
    return apiClient.post<AskBroadcastAnswer>('/memory/ask', payload);
  },
};
