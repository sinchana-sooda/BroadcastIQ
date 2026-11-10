import React from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { VideoIcon, RefreshCwIcon, RadioIcon } from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const FieldConnectView: React.FC<ModuleViewProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#1E3544]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#F1F7F7] tracking-tight">
              Field-to-Studio Connect
            </h1>
            <Badge variant={connectionStatus === 'connected' ? 'accent' : 'neutral'} size="sm">
              <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
              {connectionStatus === 'connected' ? 'REMOTE LINK READY' : 'REMOTE LINK STANDBY'}
            </Badge>
          </div>
          <p className="text-sm text-[#8FA3AD] mt-1">
            Direct remote reporter synchronization, low-latency return audio & live teleprompter rundown cueing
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
            Check Remote Links
          </Button>
          <Button variant="primary" size="md">
            Register Field Unit
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Remote Units Area (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card title="Live Field Correspondents & Units" subtitle="Active Remote Links">
            <div className="min-h-[340px] bg-[#122028] border border-[#1E3544] rounded-xl flex flex-col items-center justify-center p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-[#172832] border border-[#1E3544] flex items-center justify-center mb-4 text-[#28D7C0]">
                <VideoIcon size={24} />
              </div>
              <h3 className="text-base font-semibold text-[#F1F7F7]">
                No Remote Field Units Connected
              </h3>
              <p className="text-sm text-[#8FA3AD] max-w-md mt-2 leading-relaxed">
                Connect on-the-ground reporters via cellular bonded streams, satellite, or broadband to monitor latency, coordinate two-way return audio, and dispatch live cues.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Button variant="secondary" size="md" icon={<RadioIcon size={14} />}>
                  Configure Intake Port
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Studio-to-Field Cue Dispatcher (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card title="Studio-to-Field Cues" subtitle="Teleprompter & Audio Return">
            <div className="space-y-4">
              <div className="min-h-[160px] flex flex-col items-center justify-center text-center p-6 text-sm text-[#8FA3AD]">
                Select a connected reporter to send real-time studio rundown cues, countdowns, or floor director instructions.
              </div>
            </div>
          </Card>

          <Card title="Return Audio Telemetry">
            <div className="space-y-2.5 text-sm text-[#8FA3AD]">
              <div className="flex justify-between py-1 border-b border-[#1E3544]/60">
                <span>IFB Return Audio</span>
                <span className="text-[#F1F7F7]">Standby</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#1E3544]/60">
                <span>Field Link Protocol</span>
                <span className="text-[#F1F7F7]">SRT Caller / Listener</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Target Port</span>
                <span className="text-[#28D7C0] font-mono text-xs">8000 / UDP</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
