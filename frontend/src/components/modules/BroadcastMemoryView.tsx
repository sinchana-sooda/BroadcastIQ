import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { ArchiveIcon, SearchIcon, RefreshCwIcon, SparklesIcon } from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const BroadcastMemoryView: React.FC<ModuleViewProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  const [askQuery, setAskQuery] = useState('');

  const sampleSuggestions = [
    'Mayoral press briefing highlights from last Tuesday',
    'Port authority weather advisory and emergency response',
    'State legislative budget vote results and anchor summaries',
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#1E3544]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#F1F7F7] tracking-tight">
              Broadcast Memory + Ask the Broadcast
            </h1>
            <Badge variant={connectionStatus === 'connected' ? 'accent' : 'neutral'} size="sm">
              <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
              {connectionStatus === 'connected' ? 'ARCHIVE CONNECTED' : 'ARCHIVE STANDBY'}
            </Badge>
          </div>
          <p className="text-sm text-[#8FA3AD] mt-1">
            Archival memory store & conversational newsroom query intelligence across station history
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
            Sync Archive Index
          </Button>
        </div>
      </div>

      {/* Main Conversational Inquiry Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ask the Broadcast Input & Answers (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card
            title="Ask the Broadcast"
            subtitle="Conversational Archive Query"
            badge={<Badge variant="accent" size="sm">NATURAL LANGUAGE</Badge>}
          >
            <div className="space-y-4">
              <div className="flex gap-2.5">
                <Input
                  placeholder="Ask a question about past broadcasts, verified segments, or aired statements..."
                  value={askQuery}
                  onChange={(e) => setAskQuery(e.target.value)}
                  leftIcon={<SearchIcon size={16} />}
                />
                <Button variant="primary" size="md" icon={<SparklesIcon size={14} />}>
                  Query
                </Button>
              </div>

              {/* Suggestions */}
              <div className="space-y-2 pt-1">
                <span className="text-xs text-[#8FA3AD]">Suggested station inquiries:</span>
                <div className="flex flex-wrap gap-2">
                  {sampleSuggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => setAskQuery(suggestion)}
                      className="text-xs text-[#8FA3AD] hover:text-[#F1F7F7] bg-[#122028] hover:bg-[#1C303C] border border-[#1E3544] px-3 py-1.5 rounded-lg transition-colors text-left cursor-pointer"
                    >
                      "{suggestion}"
                    </button>
                  ))}
                </div>
              </div>

              {/* Empty / Initial State */}
              <div className="min-h-[280px] bg-[#122028] border border-[#1E3544] rounded-xl flex flex-col items-center justify-center p-8 text-center mt-4">
                <div className="w-12 h-12 rounded-full bg-[#172832] border border-[#1E3544] flex items-center justify-center mb-3 text-[#28D7C0]">
                  <ArchiveIcon size={24} />
                </div>
                <h4 className="text-base font-semibold text-[#F1F7F7]">
                  Broadcast Memory Ready
                </h4>
                <p className="text-sm text-[#8FA3AD] max-w-md mt-1.5 leading-relaxed">
                  Enter an editorial inquiry above to search across previous broadcasts, transcribed segments, and field reports. Verified historical answers will synthesize here with timecode citations.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Archival Index & Scope Details (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card title="Station Archive Index" subtitle="Indexed Corpus">
            <div className="space-y-3 text-sm text-[#8FA3AD]">
              <div className="flex justify-between py-1.5 border-b border-[#1E3544]/60">
                <span>Vector Index Store</span>
                <span className="text-[#F1F7F7]">FastAPI / ChromaDB</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#1E3544]/60">
                <span>Search Modality</span>
                <span className="text-[#F1F7F7]">Semantic & Lexical</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span>Index Sync Status</span>
                <span className="text-[#526A78]">Awaiting Backend Connection</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
