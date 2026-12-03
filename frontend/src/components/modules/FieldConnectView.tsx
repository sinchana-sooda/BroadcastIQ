import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { broadcastAudioEngine } from '../../services/audioEngine.ts';
import { STORY_CONTEXT_RECORDS } from '../../data/demoFeeds.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { StatusDot } from '../common/StatusDot.tsx';
import {
  MapPinIcon,
  RadioIcon,
  PlayIcon,
  PauseIcon,
  TvIcon,
  FilterIcon,
  LayersIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

interface SimulatedFieldUnit {
  id: string;
  name: string;
  role: string;
  region: 'bengaluru' | 'national';
  status: 'active' | 'en-route' | 'critical';
  x: number;
  y: number;
  locationName: string;
  linkType: string;
  batteryLevel: string;
}

const SIMULATED_FIELD_UNITS: SimulatedFieldUnit[] = [
  {
    id: 'rep-rohan',
    name: 'Rohan Sengupta',
    role: 'Vidhana Soudha Bureau Chief',
    region: 'bengaluru',
    status: 'active',
    x: 42,
    y: 34,
    locationName: 'Vidhana Soudha — Press Gallery, Bengaluru',
    linkType: 'Demo 5G Bonded Link',
    batteryLevel: '91% (Demo)',
  },
  {
    id: 'rep-ananya',
    name: 'Ananya Deshmukh',
    role: 'Infrastructure & Civic Desk',
    region: 'bengaluru',
    status: 'critical',
    x: 68,
    y: 58,
    locationName: 'Bellandur / Ecospace Junction, ORR',
    linkType: 'Demo OB Van Uplink',
    batteryLevel: '84% (Demo)',
  },
  {
    id: 'rep-vikram',
    name: 'Vikram Malhotra',
    role: 'Parliament Bureau Chief',
    region: 'national',
    status: 'active',
    x: 34,
    y: 30,
    locationName: 'Parliament House Media Enclosure, New Delhi',
    linkType: 'Demo Optical Studio Line',
    batteryLevel: '95% (Demo)',
  },
  {
    id: 'rep-deepak',
    name: 'Deepak Narayanan',
    role: 'Financial & RBI Bureau',
    region: 'national',
    status: 'en-route',
    x: 70,
    y: 68,
    locationName: 'RBI Mint Road HQ, Mumbai',
    linkType: 'Demo Microwave Link',
    batteryLevel: '76% (Demo)',
  },
];

export const FieldConnectView: React.FC<ModuleViewProps> = () => {
  const {
    fieldDispatches,
    addFieldDispatch,
    pushDispatchToLive,
    sendDispatchToDisplayStudio,
    setActiveStoryId,
    setActiveModuleId,
  } = useBroadcastStore();
  const { t, asrLanguage } = useI18n();

  const [activeMapRegion, setActiveMapRegion] = useState<'bengaluru' | 'national'>('bengaluru');
  const [selectedReporterId, setSelectedReporterId] = useState<string>('rep-rohan');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [filterLocation, setFilterLocation] = useState<string>('ALL');

  // New simulated dispatch composer state
  const [showComposer, setShowComposer] = useState(false);
  const [composerUnitId, setComposerUnitId] = useState<string>('rep-rohan');
  const [composerStoryId, setComposerStoryId] = useState<string>('story-transit');
  const [composerUpdate, setComposerUpdate] = useState('');
  const [composerPriority, setComposerPriority] = useState<'active' | 'critical'>('active');

  const visibleMarkers = SIMULATED_FIELD_UNITS.filter(
    (m) => m.region === activeMapRegion || filterLocation === m.id
  );

  const selectedMarker =
    SIMULATED_FIELD_UNITS.find((m) => m.id === selectedReporterId) || SIMULATED_FIELD_UNITS[0];

  const selectedUnitDispatch = fieldDispatches.find(
    (d) => d.reporterId === selectedMarker.id && d.storyId
  );
  const selectedUnitStory = selectedUnitDispatch?.storyId
    ? STORY_CONTEXT_RECORDS[selectedUnitDispatch.storyId]
    : undefined;

  const filteredDispatches = fieldDispatches.filter((d) => {
    if (filterLocation === 'ALL') return true;
    return d.reporterId === filterLocation;
  });

  const handleToggleVoicePreview = (id: string, text: string) => {
    if (playingAudioId === id) {
      broadcastAudioEngine.stopSpeech();
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(id);
      broadcastAudioEngine.speakSegment(text, 'reporter', asrLanguage, () => {
        setPlayingAudioId((prev) => (prev === id ? null : prev));
      });
    }
  };

  const handleSubmitFieldReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerUpdate.trim()) return;

    const unit =
      SIMULATED_FIELD_UNITS.find((u) => u.id === composerUnitId) || SIMULATED_FIELD_UNITS[0];
    const story =
      STORY_CONTEXT_RECORDS[composerStoryId] || STORY_CONTEXT_RECORDS['story-transit'];

    // Estimate a voice-note duration so the new dispatch exposes the preview player.
    const wordCount = composerUpdate.trim().split(/\s+/).filter(Boolean).length;
    const previewSeconds = Math.max(4, Math.round(wordCount / 2.4));
    const previewDuration = `${Math.floor(previewSeconds / 60)}:${String(
      previewSeconds % 60
    ).padStart(2, '0')}`;

    const created = addFieldDispatch({
      reporterId: unit.id,
      reporterName: unit.name,
      location: unit.locationName,
      storyId: story.id,
      storyTag: story.headline.slice(0, 32),
      summary: composerUpdate.trim().slice(0, 88),
      textUpdate: composerUpdate.trim(),
      audioDuration: previewDuration,
      status: composerPriority,
    });

    if (composerPriority === 'critical') {
      pushDispatchToLive(created, false);
    }

    setComposerUpdate('');
    setShowComposer(false);
  };

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 bg-[#101724] border border-[#222E42] rounded-xl shadow-md">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center text-[#F59E0B] shrink-0">
            <MapPinIcon size={16} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-semibold text-[#F8FAFC] tracking-tight">
                {t.field.title}
              </h1>
              <Badge variant="saffron" size="sm">
                {t.field.simulatedUnitBadge}
              </Badge>
            </div>
            <p className="text-xs text-[#94A3B8]">{t.field.simulatedTelemetryNotice}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#0B111C] rounded-lg border border-[#222E42]">
            <button
              onClick={() => {
                setActiveMapRegion('bengaluru');
                setSelectedReporterId('rep-rohan');
                setFilterLocation('ALL');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeMapRegion === 'bengaluru'
                  ? 'bg-[#14B8A6] text-[#090E17]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {t.field.bengaluruSector}
            </button>
            <button
              onClick={() => {
                setActiveMapRegion('national');
                setSelectedReporterId('rep-vikram');
                setFilterLocation('ALL');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeMapRegion === 'national'
                  ? 'bg-[#14B8A6] text-[#090E17]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {t.field.nationalBureaus}
            </button>
          </div>

          <Button
            variant="saffron"
            size="sm"
            onClick={() => setShowComposer((prev) => !prev)}
          >
            {t.field.newFieldReportBtn}
          </Button>
        </div>
      </div>

      {/* Optional Simulated Dispatch Composer */}
      {showComposer && (
        <Card title={t.field.newFieldReportBtn} subtitle={t.field.routesToLiveDesk}>
          <form onSubmit={handleSubmitFieldReport} className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            <div className="md:col-span-3 space-y-1">
              <label className="text-[11px] text-[#94A3B8] block">{t.field.reporterLabel}</label>
              <select
                value={composerUnitId}
                onChange={(e) => setComposerUnitId(e.target.value)}
                className="w-full bg-[#0B111C] text-[#F8FAFC] border border-[#222E42] rounded-lg px-2.5 py-2 outline-none"
              >
                {SIMULATED_FIELD_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.locationName.split('—')[0].trim()})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="text-[11px] text-[#94A3B8] block">{t.field.storyTagLabel}</label>
              <select
                value={composerStoryId}
                onChange={(e) => setComposerStoryId(e.target.value)}
                className="w-full bg-[#0B111C] text-[#F8FAFC] border border-[#222E42] rounded-lg px-2.5 py-2 outline-none"
              >
                {Object.values(STORY_CONTEXT_RECORDS).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.headline.slice(0, 46)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <Input
                label={t.field.dispatchUpdateLabel}
                placeholder={t.field.updatePlaceholder}
                value={composerUpdate}
                onChange={(e) => setComposerUpdate(e.target.value)}
              />
            </div>

            <div className="md:col-span-2 flex flex-col justify-end gap-1.5">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setComposerPriority((p) => (p === 'active' ? 'critical' : 'active'))
                  }
                  className={`flex-1 py-1.5 px-2 rounded-lg font-mono text-[11px] border cursor-pointer ${
                    composerPriority === 'critical'
                      ? 'bg-[#DC2626]/20 border-[#DC2626] text-[#FCA5A5]'
                      : 'bg-[#0B111C] border-[#222E42] text-[#94A3B8]'
                  }`}
                >
                  {composerPriority === 'critical' ? t.field.urgent : t.field.standard}
                </button>
                <Button type="submit" variant="primary" size="sm">
                  {t.field.submitReportBtn}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT — SIMULATED BUREAU POSITION GRID (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            title={
              activeMapRegion === 'bengaluru'
                ? t.field.bengaluruBureaus
                : t.field.delhiMumbai
            }
            subtitle={t.field.simulatedTelemetryNotice}
            badge={<Badge variant="outline" size="sm">{t.field.simulatedPositions}</Badge>}
          >
            <div className="space-y-3">
              <div className="relative aspect-4/3 w-full bg-[#070B12] border border-[#222E42] rounded-xl overflow-hidden select-none">
                <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none">
                  <defs>
                    <pattern id="field-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#32435E" strokeWidth="0.6" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#field-grid)" />
                  <circle cx="50%" cy="50%" r="28%" fill="none" stroke="#14B8A6" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.35" />
                  <circle cx="50%" cy="50%" r="44%" fill="none" stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.25" />
                  <path
                    d="M 20,220 Q 140,160 260,190 T 480,120"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.45"
                  />
                </svg>

                <div className="absolute top-3 left-3 pointer-events-none">
                  <span className="font-mono text-[10px] text-[#94A3B8] uppercase tracking-wider block">
                    {t.field.sectorLabel}: {activeMapRegion === 'bengaluru' ? t.field.bengaluruDemo : t.field.delhiMumbaiDemo}
                  </span>
                </div>

                {visibleMarkers.map((marker) => {
                  const isSelected = selectedReporterId === marker.id;
                  const colorClass =
                    marker.status === 'critical'
                      ? 'bg-[#DC2626] border-white'
                      : marker.status === 'en-route'
                        ? 'bg-[#F59E0B] border-white'
                        : 'bg-[#14B8A6] border-white';

                  return (
                    <button
                      key={marker.id}
                      onClick={() => {
                        setSelectedReporterId(marker.id);
                        setFilterLocation(marker.id);
                      }}
                      style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                    >
                      {isSelected && (
                        <span
                          className={`absolute -inset-2 rounded-full opacity-55 animate-ping ${
                            marker.status === 'critical' ? 'bg-[#EF4444]' : 'bg-[#14B8A6]'
                          }`}
                        />
                      )}

                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-transform ${colorClass} ${
                          isSelected ? 'scale-125' : 'hover:scale-110'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 bg-[#090E17] rounded-full" />
                      </div>

                      <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#101724]/95 border border-[#32435E] px-2 py-0.5 rounded text-[10px] font-semibold text-[#F8FAFC] shadow-lg pointer-events-none">
                        {marker.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Simulated Unit Details */}
              <div className="p-3.5 rounded-xl bg-[#0B111C] border border-[#222E42] space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222E42] pb-2">
                  <div className="flex items-center gap-2">
                    <StatusDot
                      status={
                        selectedMarker.status === 'critical'
                          ? 'alert'
                          : selectedMarker.status === 'en-route'
                            ? 'standby'
                            : 'active'
                      }
                      size="sm"
                    />
                    <span className="font-semibold text-sm text-[#F8FAFC]">
                      {selectedMarker.name}
                    </span>
                    <span className="text-[#94A3B8] text-[11px]">({selectedMarker.role})</span>
                  </div>
                  <Badge variant="neutral" size="sm">
                    {t.field.simulatedUnitBadge}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#64748B] block uppercase font-semibold">
                      {t.field.deployment}:
                    </span>
                    <span className="text-[#F8FAFC] font-medium">{selectedMarker.locationName}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block uppercase font-semibold">
                      {t.field.linkType}:
                    </span>
                    <span className="text-[#14B8A6] font-medium">{selectedMarker.linkType}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block uppercase font-semibold">
                      {t.field.battery}:
                    </span>
                    <span className="text-[#F8FAFC] font-mono">{selectedMarker.batteryLevel}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#222E42] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[#64748B] block uppercase font-semibold text-[11px]">
                      {t.field.assignedStory}:
                    </span>
                    {selectedUnitStory ? (
                      <span className="text-[#F8FAFC] font-medium text-xs">
                        {selectedUnitStory.headline}
                      </span>
                    ) : (
                      <span className="text-[#64748B] text-[11px]">
                        {t.field.noAssignedStory}
                      </span>
                    )}
                  </div>

                  {selectedUnitStory && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActiveStoryId(selectedUnitStory.id);
                        setActiveModuleId('story-context');
                      }}
                      icon={<LayersIcon size={12} />}
                      className="text-[#14B8A6]"
                    >
                      {t.field.viewInStory}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* RIGHT — DISPATCH STREAM (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            title={t.field.dispatchesTitle}
            subtitle={`${filteredDispatches.length} ${t.field.dispatchCount}`}
            actions={
              <div className="flex flex-wrap items-center gap-1 text-xs">
                <FilterIcon size={12} className="text-[#14B8A6]" />
                <button
                  onClick={() => setFilterLocation('ALL')}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    filterLocation === 'ALL'
                      ? 'bg-[#14B8A6] text-[#090E17] font-semibold'
                      : 'text-[#94A3B8] hover:bg-[#161F30]'
                  }`}
                >
                  {t.field.filterAll}
                </button>
                {SIMULATED_FIELD_UNITS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setFilterLocation(m.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      filterLocation === m.id
                        ? 'bg-[#F59E0B] text-[#090E17] font-bold'
                        : 'text-[#94A3B8] hover:bg-[#161F30]'
                    }`}
                  >
                    {m.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-[510px] overflow-y-auto space-y-3 pr-1 text-xs">
              {filteredDispatches.map((dispatch) => {
                const isVoicePlaying = playingAudioId === dispatch.id;

                return (
                  <div
                    key={dispatch.id}
                    className={`p-3.5 rounded-xl border space-y-2.5 transition-colors ${
                      dispatch.status === 'critical'
                        ? 'bg-[#DC2626]/10 border-[#DC2626]/45'
                        : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#222E42]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#F8FAFC]">
                          {dispatch.reporterName}
                        </span>
                        <span className="text-[#94A3B8] text-[11px]">• {dispatch.location}</span>
                      </div>
                      <span className="font-mono text-[#64748B] text-[11px] shrink-0">
                        {dispatch.timestamp}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="teal" size="sm">
                        {dispatch.storyTag}
                      </Badge>
                      {dispatch.status === 'critical' && (
                        <Badge variant="alert" size="sm">
                          {t.field.urgentFieldAlert}
                        </Badge>
                      )}
                    </div>

                    <p className="text-[#E2E8F0] leading-relaxed text-[13px] select-text">
                      {dispatch.textUpdate}
                    </p>

                    {dispatch.audioDuration && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-[#101724] border border-[#222E42]">
                        <button
                          onClick={() =>
                            handleToggleVoicePreview(dispatch.id, dispatch.textUpdate)
                          }
                          className="p-1.5 rounded-full bg-[#14B8A6] text-[#090E17] hover:bg-[#2DD4BF] transition-colors cursor-pointer"
                          title={t.field.fieldVoiceNote}
                        >
                          {isVoicePlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                        </button>
                        <span className="text-xs text-[#F8FAFC] font-medium">
                          {t.field.fieldVoiceNote}
                        </span>
                        <span className="font-mono text-[11px] text-[#94A3B8] ml-auto">
                          {dispatch.audioDuration}
                        </span>
                      </div>
                    )}

                    {/* Cross-Module Routing Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222E42]">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => pushDispatchToLive(dispatch, true)}
                          icon={<RadioIcon size={12} />}
                          className="text-[#14B8A6]"
                        >
                          {t.field.pushToLive}
                        </Button>

                        {dispatch.storyId && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActiveStoryId(dispatch.storyId!);
                              setActiveModuleId('story-context');
                            }}
                            icon={<LayersIcon size={12} />}
                          >
                            {t.field.viewInStory}
                          </Button>
                        )}
                      </div>

                      <Button
                        variant="saffron"
                        size="sm"
                        onClick={() => sendDispatchToDisplayStudio(dispatch, undefined, true)}
                        icon={<TvIcon size={12} />}
                      >
                        {t.field.sendToDisplay}
                      </Button>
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
