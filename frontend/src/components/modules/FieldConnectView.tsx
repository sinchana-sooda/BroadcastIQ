import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import {
  MapPinIcon,
  RadioIcon,
  PlayIcon,
  PauseIcon,
  TvIcon,
  FilterIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

interface TacticalFieldMarker {
  id: string;
  name: string;
  role: string;
  region: 'bengaluru' | 'national';
  status: 'active' | 'en-route' | 'critical';
  x: number; // percentage
  y: number; // percentage
  locationName: string;
  latencyMs: number;
  batteryLevel: string;
  signalStrength: string;
}

const INDIAN_FIELD_MARKERS: TacticalFieldMarker[] = [
  {
    id: 'rep-rohan',
    name: 'Rohan Sengupta',
    role: 'Vidhana Soudha Bureau Chief',
    region: 'bengaluru',
    status: 'active',
    x: 42,
    y: 34,
    locationName: 'Vidhana Soudha — Press Gallery Gate 3',
    latencyMs: 14,
    batteryLevel: '91%',
    signalStrength: '5G Bonded (Airtel/Jio Live Link)',
  },
  {
    id: 'rep-ananya',
    name: 'Ananya Deshmukh',
    role: 'Transit & Infrastructure Correspondent',
    region: 'bengaluru',
    status: 'active',
    x: 68,
    y: 56,
    locationName: 'Bellandur / Ecospace Junction (Outer Ring Road)',
    latencyMs: 22,
    batteryLevel: '84%',
    signalStrength: 'OB Van Satellite Uplink',
  },
  {
    id: 'rep-vikram',
    name: 'Vikram Malhotra',
    role: 'Parliament Bureau Chief',
    region: 'national',
    status: 'active',
    x: 32,
    y: 28,
    locationName: 'Parliament House Media Enclosure, New Delhi',
    latencyMs: 18,
    batteryLevel: '95%',
    signalStrength: 'Leased Optical Line (1 Gbps)',
  },
  {
    id: 'rep-deepak',
    name: 'Deepak Narayanan',
    role: 'Financial Markets & RBI Bureau',
    region: 'national',
    status: 'en-route',
    x: 72,
    y: 70,
    locationName: 'RBI HQ / Mint Road Media Room, Mumbai',
    latencyMs: 26,
    batteryLevel: '76%',
    signalStrength: 'Microwave Field Link',
  },
];

export const FieldConnectView: React.FC<ModuleViewProps> = () => {
  const { fieldDispatches, pushDispatchToLive, sendDispatchToDisplayStudio } =
    useBroadcastStore();

  const [activeMapRegion, setActiveMapRegion] = useState<'bengaluru' | 'national'>('bengaluru');
  const [selectedReporterId, setSelectedReporterId] = useState<string>('rep-rohan');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [filterLocation, setFilterLocation] = useState<string>('ALL');

  const visibleMarkers = INDIAN_FIELD_MARKERS.filter(
    (m) => m.region === activeMapRegion || filterLocation === m.id
  );

  const selectedMarker =
    INDIAN_FIELD_MARKERS.find((m) => m.id === selectedReporterId) || INDIAN_FIELD_MARKERS[0];

  const filteredDispatches = fieldDispatches.filter((d) => {
    if (filterLocation === 'ALL') return true;
    return d.reporterId === filterLocation;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto select-none">
      {/* Editorial Control Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 bg-white border border-[#E2DDD3] rounded-xl shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E6A23C]/15 border border-[#E6A23C]/30 flex items-center justify-center text-[#E6A23C]">
            <MapPinIcon size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-lg font-bold text-[#101820] tracking-tight">
                Field-to-Studio Operational Desk
              </h1>
              <Badge variant="saffron" size="sm">
                4 REGISTERED BUREAUS
              </Badge>
            </div>
            <p className="text-xs text-[#78838D]">
              Tactical telemetry and field updates synchronized with live rundown
            </p>
          </div>
        </div>

        {/* Region Switcher Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F3F0E8] rounded-lg border border-[#E2DDD3]">
          <button
            onClick={() => {
              setActiveMapRegion('bengaluru');
              setSelectedReporterId('rep-rohan');
            }}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeMapRegion === 'bengaluru'
                ? 'bg-[#101820] text-white shadow-xs'
                : 'text-[#78838D] hover:text-[#101820]'
            }`}
          >
            Bengaluru Metro Desk
          </button>
          <button
            onClick={() => {
              setActiveMapRegion('national');
              setSelectedReporterId('rep-vikram');
            }}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeMapRegion === 'national'
                ? 'bg-[#101820] text-white shadow-xs'
                : 'text-[#78838D] hover:text-[#101820]'
            }`}
          >
            National Bureaus (Delhi / Mumbai)
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* A. LEFT — TACTICAL MAP (~50% - 6 of 12 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            variant="light"
            title={activeMapRegion === 'bengaluru' ? 'Bengaluru Metropolitan Tactical Grid' : 'National Bureau Network'}
            subtitle={activeMapRegion === 'bengaluru' ? 'Outer Ring Road & Vidhana Soudha Sector' : 'Parliament & Financial Desks'}
            badge={<Badge variant="dark" size="sm">GPS TELEMETRY</Badge>}
          >
            <div className="space-y-3">
              {/* Tactical Dark Radar Canvas */}
              <div className="relative aspect-4/3 w-full bg-[#101820] border border-[#2A3746] rounded-xl overflow-hidden select-none">
                {/* Tactical grid background lines */}
                <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none">
                  <defs>
                    <pattern id="field-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#78838D" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#field-grid)" />
                  {/* Concentric radar range rings */}
                  <circle cx="50%" cy="50%" r="28%" fill="none" stroke="#E6A23C" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.3" />
                  <circle cx="50%" cy="50%" r="44%" fill="none" stroke="#167D78" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.3" />
                  {/* Stylized arterial transit / transit corridor line */}
                  <path
                    d="M 20,220 Q 140,160 260,190 T 480,120"
                    fill="none"
                    stroke="#E6A23C"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.5"
                  />
                  <path
                    d="M 120,40 Q 220,140 320,290"
                    fill="none"
                    stroke="#167D78"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    opacity="0.4"
                  />
                </svg>

                {/* Region watermark */}
                <div className="absolute top-3 left-3 pointer-events-none">
                  <span className="font-mono text-[10px] text-[#78838D] uppercase tracking-wider block">
                    SECTOR: {activeMapRegion === 'bengaluru' ? 'KA-BLR-ORR' : 'IN-DEL-BOM'}
                  </span>
                  <span className="font-mono text-[9px] text-[#E6A23C]">
                    LAT: 12.9716° N • LON: 77.5946° E
                  </span>
                </div>

                {/* Coordinate Markers on Map */}
                {visibleMarkers.map((marker) => {
                  const isSelected = selectedReporterId === marker.id;
                  const colorClass =
                    marker.status === 'active'
                      ? 'bg-[#E6A23C] border-white shadow-[0_0_12px_rgba(230,162,60,0.5)]'
                      : marker.status === 'en-route'
                        ? 'bg-[#167D78] border-white'
                        : 'bg-[#C9423A] border-white shadow-[0_0_12px_rgba(201,66,58,0.5)]';

                  return (
                    <button
                      key={marker.id}
                      onClick={() => {
                        setSelectedReporterId(marker.id);
                        setFilterLocation(marker.id);
                      }}
                      style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                    >
                      {/* Pulse ring for active selection */}
                      {isSelected && (
                        <span
                          className={`absolute -inset-2 rounded-full opacity-60 animate-ping ${
                            marker.status === 'critical' ? 'bg-[#C9423A]' : 'bg-[#E6A23C]'
                          }`}
                        />
                      )}

                      {/* Map Pin Dot */}
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-transform ${colorClass} ${
                          isSelected ? 'scale-125' : 'hover:scale-110'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 bg-[#101820] rounded-full" />
                      </div>

                      {/* Floating Reporter Label */}
                      <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#101820]/95 border border-[#2A3746] px-2 py-0.5 rounded text-[10px] font-semibold text-white shadow-lg pointer-events-none">
                        {marker.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Reporter Telemetry Card */}
              <div className="p-3.5 rounded-xl bg-[#F9F7F3] border border-[#E2DDD3] space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-2">
                  <div className="flex items-center gap-2">
                    <StatusDot
                      status={
                        selectedMarker.status === 'active'
                          ? 'active'
                          : selectedMarker.status === 'critical'
                            ? 'alert'
                            : 'standby'
                      }
                      size="sm"
                    />
                    <span className="font-serif font-bold text-sm text-[#101820]">
                      {selectedMarker.name}
                    </span>
                    <span className="text-[#78838D] text-[11px]">({selectedMarker.role})</span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-[#167D78] bg-[#167D78]/10 px-2 py-0.5 rounded">
                    LATENCY: {selectedMarker.latencyMs}ms
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#78838D] block text-[10px] uppercase font-semibold">Deployment:</span>
                    <span className="text-[#101820] font-medium">{selectedMarker.locationName}</span>
                  </div>
                  <div>
                    <span className="text-[#78838D] block text-[10px] uppercase font-semibold">Telemetry Link:</span>
                    <span className="text-[#101820] font-medium">{selectedMarker.signalStrength}</span>
                  </div>
                  <div>
                    <span className="text-[#78838D] block text-[10px] uppercase font-semibold">Field Battery:</span>
                    <span className="text-[#101820] font-mono font-bold">{selectedMarker.batteryLevel}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* B. RIGHT — DISPATCH STREAM (~50% - 6 of 12 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            variant="light"
            title="Chronological Field Dispatches"
            subtitle={`${filteredDispatches.length} updates logged from active bureaus`}
            actions={
              <div className="flex items-center gap-1.5 text-xs">
                <FilterIcon size={12} className="text-[#167D78]" />
                <button
                  onClick={() => setFilterLocation('ALL')}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    filterLocation === 'ALL'
                      ? 'bg-[#101820] text-white font-semibold'
                      : 'text-[#78838D] hover:bg-[#F3F0E8]'
                  }`}
                >
                  ALL
                </button>
                {INDIAN_FIELD_MARKERS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setFilterLocation(m.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      filterLocation === m.id
                        ? 'bg-[#E6A23C] text-[#101820] font-bold'
                        : 'text-[#78838D] hover:bg-[#F3F0E8]'
                    }`}
                  >
                    {m.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-[490px] overflow-y-auto space-y-3 pr-1 text-xs">
              {filteredDispatches.map((dispatch) => {
                const isVoicePlaying = playingAudioId === dispatch.id;

                return (
                  <div
                    key={dispatch.id}
                    className="p-3.5 rounded-xl bg-white border border-[#E2DDD3] space-y-2.5 hover:border-[#167D78]/40 transition-colors shadow-2xs"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#E2DDD3]">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-sm text-[#101820]">
                          {dispatch.reporterName}
                        </span>
                        <span className="text-[#78838D] text-[11px]">
                          • {dispatch.location}
                        </span>
                      </div>
                      <span className="font-mono text-[#78838D] text-[11px]">
                        {dispatch.timestamp}
                      </span>
                    </div>

                    {/* Associated Story Tag */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-[#167D78] bg-[#167D78]/10 px-2 py-0.5 rounded font-semibold border border-[#167D78]/20">
                        {dispatch.storyTag}
                      </span>
                    </div>

                    {/* Dispatch Text Update */}
                    <p className="text-[#101820] leading-relaxed text-xs">
                      {dispatch.textUpdate}
                    </p>

                    {/* Audio Voice Note Player if present */}
                    {dispatch.audioDuration && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-[#F9F7F3] border border-[#E2DDD3]">
                        <button
                          onClick={() => setPlayingAudioId(isVoicePlaying ? null : dispatch.id)}
                          className="p-1 rounded-full bg-[#E6A23C] text-[#101820] hover:bg-[#167D78] hover:text-white transition-colors cursor-pointer"
                        >
                          {isVoicePlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                        </button>
                        <span className="text-xs text-[#101820] font-medium">Field Voice Note</span>
                        <span className="font-mono text-[11px] text-[#78838D] ml-auto">
                          {dispatch.audioDuration}
                        </span>
                      </div>
                    )}

                    {/* Routing Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#E2DDD3]">
                      <span className="text-[10px] text-[#78838D] font-medium">Newsroom Routing:</span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => pushDispatchToLive(dispatch)}
                          icon={<RadioIcon size={12} />}
                          className="text-[#167D78] hover:bg-[#167D78]/10 text-xs font-semibold"
                          title="Inject into Live Intelligence Event Stream"
                        >
                          Push to Live
                        </Button>
                        <Button
                          variant="saffron"
                          size="sm"
                          onClick={() => sendDispatchToDisplayStudio(dispatch)}
                          icon={<TvIcon size={12} />}
                          className="text-xs font-semibold"
                          title="Prepare Lower-Third Graphic"
                        >
                          Send to Display
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
