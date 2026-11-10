import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import {
  RadioIcon,
  SearchIcon,
  RefreshCwIcon,
  SlidersIcon,
  ActivityIcon,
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
  const [selectedChannel, setSelectedChannel] = useState('Channel 01 — Main Ingest');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Editorial Module Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#1E3544]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#F1F7F7] tracking-tight">
              Real-Time Broadcast Intelligence
            </h1>
            <Badge variant={connectionStatus === 'connected' ? 'accent' : 'neutral'} size="sm">
              <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
              {connectionStatus === 'connected' ? 'LIVE STREAMING' : 'FEED STANDBY'}
            </Badge>
          </div>
          <p className="text-sm text-[#8FA3AD] mt-1">
            Continuous broadcast stream monitoring, speech transcription & live newsroom cues
          </p>
        </div>

        {/* Source Selector & Actions */}
        <div className="flex items-center gap-2.5">
          <select
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="bg-[#172832] text-sm text-[#F1F7F7] border border-[#1E3544] rounded-lg px-3 py-2 outline-none focus:border-[#28D7C0]/60 cursor-pointer"
          >
            <option>Channel 01 — Main Ingest (SDI/SRT)</option>
            <option>Channel 02 — Studio Floor Mic Return</option>
            <option>Channel 03 — Remote Live Feed</option>
          </select>
          <Button
            variant="secondary"
            size="md"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={14} />}
          >
            Check Feed
          </Button>
        </div>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Transcript Canvas (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card
            title="Live Speech & Transcript Stream"
            subtitle={selectedChannel}
            actions={
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoScroll(!autoScroll)}
                  className={`text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    autoScroll
                      ? 'bg-[#28D7C0]/15 text-[#28D7C0]'
                      : 'text-[#8FA3AD] hover:bg-[#122028]'
                  }`}
                >
                  Auto-scroll: {autoScroll ? 'ON' : 'OFF'}
                </button>
              </div>
            }
          >
            <div className="space-y-4">
              {/* Transcript Search Filter */}
              <Input
                placeholder="Search live transcript or filter speakers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<SearchIcon size={14} />}
              />

              {/* Transcript Scroll Container / Honest Empty State */}
              <div className="min-h-[380px] bg-[#122028] border border-[#1E3544] rounded-xl flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-[#172832] border border-[#1E3544] flex items-center justify-center mb-4 text-[#28D7C0]">
                  <RadioIcon size={24} />
                </div>
                <h3 className="text-base font-semibold text-[#F1F7F7]">
                  No Broadcast Audio Source Connected
                </h3>
                <p className="text-sm text-[#8FA3AD] max-w-md mt-2 leading-relaxed">
                  Connect a live broadcast stream or audio ingest feed via the FastAPI backend to start real-time speech extraction, speaker segmentation, and editorial cueing.
                </p>
                <div className="flex items-center gap-3 mt-6">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={onRefreshConnection}
                    isLoading={isCheckingStatus}
                    icon={<ActivityIcon size={14} />}
                  >
                    Connect Stream Source
                  </Button>
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => {}}
                    icon={<SlidersIcon size={14} />}
                  >
                    Audio Input Settings
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Editorial Rail (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Channel Telemetry */}
          <Card title="Ingest Channel Profile" subtitle="Channel 01">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-[#1E3544]/60">
                <span className="text-[#8FA3AD]">Connection State</span>
                <span className="text-[#F1F7F7] font-medium flex items-center gap-1.5">
                  <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
                  {connectionStatus === 'connected' ? 'Stream Online' : 'Standby / Offline'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#1E3544]/60">
                <span className="text-[#8FA3AD]">Ingest Protocol</span>
                <span className="text-[#F1F7F7]">SRT / RTMP / SDI</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#1E3544]/60">
                <span className="text-[#8FA3AD]">Audio Channels</span>
                <span className="text-[#F1F7F7]">2 CH (Stereo 48 kHz)</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#8FA3AD]">Target Endpoint</span>
                <span className="text-xs text-[#28D7C0] font-mono">/ws/broadcast</span>
              </div>
            </div>
          </Card>

          {/* Real-time Entity Tags (Honest Empty State) */}
          <Card title="Live Entities & Topic Signals">
            <div className="min-h-[140px] flex flex-col items-center justify-center text-center p-4">
              <span className="text-xs text-[#8FA3AD]">
                Key entities, names, and topic clusters will appear here as speech is detected on the broadcast feed.
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
