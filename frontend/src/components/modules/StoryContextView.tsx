import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { SparklesIcon, SearchIcon, RefreshCwIcon } from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const StoryContextView: React.FC<ModuleViewProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  const [searchTopic, setSearchTopic] = useState('');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#1E3544]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#F1F7F7] tracking-tight">
              Smart Story & Broadcast Context
            </h1>
            <Badge variant={connectionStatus === 'connected' ? 'accent' : 'neutral'} size="sm">
              <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
              {connectionStatus === 'connected' ? 'STORY SYNC ACTIVE' : 'STORY SYNC STANDBY'}
            </Badge>
          </div>
          <p className="text-sm text-[#8FA3AD] mt-1">
            Automated narrative background, historical timelines & cross-story correlation for anchor desks
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="md"
            onClick={onRefreshConnection}
            isLoading={isCheckingStatus}
            icon={<RefreshCwIcon size={14} />}
          >
            Sync Stories
          </Button>
        </div>
      </div>

      {/* Story Search Bar */}
      <div className="max-w-2xl">
        <Input
          placeholder="Search news subject, ongoing coverage topic, or entity..."
          value={searchTopic}
          onChange={(e) => setSearchTopic(e.target.value)}
          leftIcon={<SearchIcon size={16} />}
        />
      </div>

      {/* Two-Column Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Story Dossier (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title="Editorial Story Dossier"
            subtitle="Anchor Background Brief"
            badge={<Badge variant="outline" size="sm">DOSSIER</Badge>}
          >
            <div className="min-h-[340px] bg-[#122028] border border-[#1E3544] rounded-xl flex flex-col items-center justify-center p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-[#172832] border border-[#1E3544] flex items-center justify-center mb-4 text-[#28D7C0]">
                <SparklesIcon size={24} />
              </div>
              <h3 className="text-base font-semibold text-[#F1F7F7]">
                No Story Selected for Context Compilation
              </h3>
              <p className="text-sm text-[#8FA3AD] max-w-md mt-2 leading-relaxed">
                Select an active story topic from current broadcast ingestion or search the archive to generate real-time historical timelines, editorial summaries, and narrative intelligence.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Button variant="primary" size="md">
                  Browse Active Story Topics
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Historical Timeline & Key Figures (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card title="Historical Coverage Timeline" subtitle="Correlated Milestones">
            <div className="min-h-[160px] flex flex-col items-center justify-center text-center p-6 text-sm text-[#8FA3AD]">
              Historical milestones, previous broadcast airings, and timeline developments will appear here when a story is active.
            </div>
          </Card>

          <Card title="Key Figures & Official Entities">
            <div className="min-h-[140px] flex flex-col items-center justify-center text-center p-6 text-sm text-[#8FA3AD]">
              Verified entity profiles, official spokespeople, and relevant background data will synchronize automatically.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
