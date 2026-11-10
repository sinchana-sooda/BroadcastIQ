import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import { MonitorIcon, RefreshCwIcon, SlidersIcon } from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const DisplayEngineView: React.FC<ModuleViewProps> = ({
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  const [lowerThirdActive, setLowerThirdActive] = useState(false);
  const [tickerActive, setTickerActive] = useState(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#1E3544]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#F1F7F7] tracking-tight">
              Intelligent Broadcast Display Engine
            </h1>
            <Badge variant={connectionStatus === 'connected' ? 'accent' : 'neutral'} size="sm">
              <StatusDot status={connectionStatus === 'connected' ? 'active' : 'disconnected'} size="sm" />
              {connectionStatus === 'connected' ? 'DISPLAY ENGINE READY' : 'OUTPUT STANDBY'}
            </Badge>
          </div>
          <p className="text-sm text-[#8FA3AD] mt-1">
            Dynamic on-air graphics orchestration, automated lower-thirds, tickers & studio video wall feeds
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
            Check Display Engine
          </Button>
        </div>
      </div>

      {/* Main Studio Display Canvas & Layer Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* On-Air 16:9 Broadcast Monitor Preview (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card
            title="On-Air Display Output Monitor"
            subtitle="1080p Studio Feed Preview"
            badge={<Badge variant="outline" size="sm">PROGRAM</Badge>}
          >
            {/* 16:9 Aspect Ratio Broadcast Slate */}
            <div className="relative aspect-video w-full bg-[#0B151B] border border-[#1E3544] rounded-xl overflow-hidden flex flex-col items-center justify-center p-6 text-center select-none">
              {/* Corner TV Safe Area Guides */}
              <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-[#1E3544]" />
              <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-[#1E3544]" />
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-[#1E3544]" />
              <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-[#1E3544]" />

              <div className="w-12 h-12 rounded-full bg-[#172832] border border-[#1E3544] flex items-center justify-center mb-3 text-[#28D7C0]">
                <MonitorIcon size={24} />
              </div>
              <h4 className="text-base font-semibold text-[#F1F7F7]">
                Program Graphics Feed in Standby
              </h4>
              <p className="text-sm text-[#8FA3AD] max-w-sm mt-1.5 leading-relaxed">
                On-air lower-thirds, ticker data, and breaking alert graphics will render onto this canvas when triggered by the broadcast rundown.
              </p>
            </div>
          </Card>
        </div>

        {/* Graphics Layer Controls (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card title="Graphics Layer Queue" subtitle="On-Air Overlays">
            <div className="space-y-3">
              {/* Lower-third Toggle Row */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#122028] border border-[#1E3544]">
                <div>
                  <span className="text-sm font-medium text-[#F1F7F7] block">Lower-Third Banner</span>
                  <span className="text-xs text-[#8FA3AD]">Speaker name & topic title</span>
                </div>
                <button
                  onClick={() => setLowerThirdActive(!lowerThirdActive)}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                    lowerThirdActive
                      ? 'bg-[#28D7C0] text-[#0B151B]'
                      : 'bg-[#172832] text-[#8FA3AD] border border-[#1E3544]'
                  }`}
                >
                  {lowerThirdActive ? 'Cued' : 'Standby'}
                </button>
              </div>

              {/* News Ticker Toggle Row */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#122028] border border-[#1E3544]">
                <div>
                  <span className="text-sm font-medium text-[#F1F7F7] block">Bottom Ticker</span>
                  <span className="text-xs text-[#8FA3AD]">Continuous news ticker stream</span>
                </div>
                <button
                  onClick={() => setTickerActive(!tickerActive)}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                    tickerActive
                      ? 'bg-[#28D7C0] text-[#0B151B]'
                      : 'bg-[#172832] text-[#8FA3AD] border border-[#1E3544]'
                  }`}
                >
                  {tickerActive ? 'Cued' : 'Standby'}
                </button>
              </div>

              {/* Studio Video Wall Slate */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#122028] border border-[#1E3544]">
                <div>
                  <span className="text-sm font-medium text-[#F1F7F7] block">Video Wall Slate</span>
                  <span className="text-xs text-[#8FA3AD]">Studio backdrop display output</span>
                </div>
                <span className="text-xs text-[#526A78] font-medium px-2 py-1 bg-[#172832] rounded">
                  Inactive
                </span>
              </div>
            </div>
          </Card>

          <Card title="Display Pipeline Settings">
            <div className="space-y-2.5 text-sm text-[#8FA3AD]">
              <div className="flex justify-between py-1 border-b border-[#1E3544]/60">
                <span>Output Resolution</span>
                <span className="text-[#F1F7F7]">1920 × 1080 (60 fps)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#1E3544]/60">
                <span>Render Protocol</span>
                <span className="text-[#F1F7F7]">NDI / HDMI / WebRTC</span>
              </div>
              <div className="pt-1">
                <Button variant="ghost" size="sm" icon={<SlidersIcon size={14} />} className="w-full">
                  Configure Render Targets
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
