import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore, type GraphicAsset } from '../../services/broadcastStore.tsx';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import {
  TvIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
  XIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const DisplayEngineView: React.FC<ModuleViewProps> = () => {
  const {
    graphicAssets,
    selectedAssetId,
    setSelectedAssetId,
    approveAssetForAir,
    requestAssetRevision,
    rejectAsset,
    updateAsset,
  } = useBroadcastStore();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'ON-AIR' | 'DRAFT'>('ALL');
  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(true);
  const [backdropTheme, setBackdropTheme] = useState<'studio' | 'newsroom' | 'dark'>('studio');
  const [revisionNote, setRevisionNote] = useState('');
  const [showRevisionInput, setShowRevisionInput] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const selectedAsset: GraphicAsset =
    graphicAssets.find((a) => a.id === selectedAssetId) ||
    graphicAssets[0] || {
      id: 'empty',
      type: 'lower-third',
      headline: 'NO ASSET SELECTED',
      subline: 'Select a graphic asset from the production queue',
      storyTag: 'General',
      category: 'Lower Third',
      status: 'DRAFT',
      createdAt: '11:00:00',
      version: 1,
    };

  const filteredAssets = graphicAssets.filter((a) => {
    if (statusFilter === 'ALL') return true;
    return a.status === statusFilter;
  });

  const handleApprove = (id: string) => {
    approveAssetForAir(id);
    setActionFeedback(`Asset "${selectedAsset.headline}" APPROVED for air transmission.`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleRevision = (id: string) => {
    requestAssetRevision(id, revisionNote || undefined);
    setShowRevisionInput(false);
    setRevisionNote('');
    setActionFeedback(`Revision requested for "${selectedAsset.headline}".`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleReject = (id: string) => {
    rejectAsset(id);
    setActionFeedback(`Asset rejected and removed from rundown.`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto select-none">
      {/* Editorial Control Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-2.5 bg-[#131A26] border border-[#1E293B] rounded-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <TvIcon size={18} className="text-[#00E5FF]" />
            <span className="text-sm font-semibold text-[#F8FAFC]">Display Studio & Graphics Engine</span>
          </div>
          <Badge variant="cyan" size="sm">
            1080p59.94 BROADCAST CANVAS
          </Badge>
          <span className="text-xs text-[#94A3B8] hidden md:inline">
            Human-in-the-loop broadcast graphics review & rendering
          </span>
        </div>

        {/* Action feedback toast */}
        {actionFeedback && (
          <div className="text-xs px-3 py-1 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-medium animate-in fade-in">
            {actionFeedback}
          </div>
        )}
      </div>

      {/* Main Three-Column Layout: Queue (20%) | 16:9 Canvas (55%) | Approval Panel (25%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* A. LEFT — ASSET QUEUE (~20% - 3 of 12 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <Card
            title="Asset Queue"
            subtitle={`${filteredAssets.length} graphics`}
            actions={
              <button
                onClick={() => {
                  const newDraft: GraphicAsset = {
                    id: `draft-${Date.now()}`,
                    type: 'lower-third',
                    headline: 'NEW LOWER THIRD',
                    subline: 'Speaker title or subject description',
                    storyTag: 'Breaking Coverage',
                    category: 'Lower Third',
                    status: 'DRAFT',
                    createdAt: new Date().toTimeString().slice(0, 8),
                    version: 1,
                  };
                  updateAsset(newDraft.id, newDraft);
                  setSelectedAssetId(newDraft.id);
                }}
                className="text-[11px] text-[#00E5FF] hover:underline cursor-pointer"
              >
                + New Asset
              </button>
            }
          >
            <div className="space-y-2">
              {/* Status Tabs */}
              <div className="flex flex-wrap gap-1 pb-2 border-b border-[#1E293B] text-[10px] font-mono">
                {(['ALL', 'PENDING', 'APPROVED', 'ON-AIR', 'DRAFT'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-[#14B8A6] text-[#0B0F17] font-semibold'
                        : 'text-[#94A3B8] hover:bg-[#172033]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Asset List */}
              <div className="h-[520px] overflow-y-auto space-y-2 pr-1 text-xs">
                {filteredAssets.map((asset) => {
                  const isSelected = selectedAsset.id === asset.id;

                  return (
                    <button
                      key={asset.id}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#172033] border-[#00E5FF]/60 shadow-xs'
                          : 'bg-[#131A26] border-[#1E293B] hover:border-[#334155]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#1E293B]/60 text-[10px] font-mono">
                        <span className="text-[#94A3B8] uppercase">{asset.type}</span>
                        <span
                          className={`font-semibold px-1.5 py-0.2 rounded ${
                            asset.status === 'ON-AIR'
                              ? 'bg-[#00E5FF]/20 text-[#00E5FF]'
                              : asset.status === 'APPROVED'
                                ? 'bg-[#10B981]/20 text-[#10B981]'
                                : asset.status === 'PENDING'
                                  ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                                  : 'bg-[#64748B]/20 text-[#94A3B8]'
                          }`}
                        >
                          {asset.status}
                        </span>
                      </div>

                      <h4 className="font-semibold text-xs text-[#F8FAFC] truncate">
                        {asset.headline}
                      </h4>
                      <p className="text-[11px] text-[#94A3B8] truncate mt-0.5 font-normal">
                        {asset.subline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* B. CENTRE — 16:9 BROADCAST PREVIEW CANVAS (~55% - 6 of 12 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            title="Program Output Preview"
            subtitle="16:9 Broadcast Safe Area"
            actions={
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setShowSafeGuides(!showSafeGuides)}
                  className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    showSafeGuides
                      ? 'bg-[#14B8A6]/20 text-[#00E5FF] border border-[#14B8A6]/30'
                      : 'text-[#94A3B8] hover:bg-[#172033]'
                  }`}
                >
                  SAFE GUIDES: {showSafeGuides ? 'ON' : 'OFF'}
                </button>
                <select
                  value={backdropTheme}
                  onChange={(e) =>
                    setBackdropTheme(e.target.value as 'studio' | 'newsroom' | 'dark')
                  }
                  className="bg-[#172033] text-[11px] text-[#F8FAFC] border border-[#1E293B] rounded px-2 py-0.5 outline-none cursor-pointer"
                >
                  <option value="studio">Studio Desk Backdrop</option>
                  <option value="newsroom">Newsroom Control B-Roll</option>
                  <option value="dark">Dark Broadcast Slate</option>
                </select>
              </div>
            }
          >
            <div className="space-y-3">
              {/* True 16:9 Aspect Ratio Television Monitor Frame */}
              <div
                className={`relative aspect-video w-full rounded-xl overflow-hidden border border-[#1E293B] flex flex-col justify-between p-4 select-none ${
                  backdropTheme === 'studio'
                    ? 'bg-gradient-to-br from-[#0B0F17] via-[#131A26] to-[#172033]'
                    : backdropTheme === 'newsroom'
                      ? 'bg-gradient-to-tr from-[#131A26] via-[#0B0F17] to-[#1E293B]'
                      : 'bg-[#0B0F17]'
                }`}
              >
                {/* 1. Action-Safe Area Guide (90%) */}
                {showSafeGuides && (
                  <div className="absolute inset-[5%] border border-dashed border-[#00E5FF]/20 rounded pointer-events-none flex flex-col justify-between">
                    <span className="text-[9px] font-mono text-[#00E5FF]/40 p-1">ACTION SAFE (90%)</span>
                  </div>
                )}

                {/* 2. Title-Safe Area Guide (80%) */}
                {showSafeGuides && (
                  <div className="absolute inset-[10%] border border-dotted border-[#F59E0B]/20 rounded pointer-events-none flex flex-col justify-between">
                    <span className="text-[9px] font-mono text-[#F59E0B]/40 p-1">TITLE SAFE (80%)</span>
                  </div>
                )}

                {/* Monitor Header Overlay / On-Air Bug */}
                <div className="flex items-center justify-between z-10">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-black/80 border border-[#1E293B] font-mono text-[10px] text-[#F8FAFC] font-semibold">
                      {selectedAsset.status === 'ON-AIR' ? 'PGM 1 — LIVE' : 'PREVIEW BUS'}
                    </span>
                    <span className="text-[10px] text-[#94A3B8] font-mono bg-black/60 px-2 py-0.5 rounded">
                      1080p59.94
                    </span>
                  </div>

                  <div className="px-2 py-0.5 rounded bg-[#131A26]/80 border border-[#1E293B] font-mono font-bold text-xs text-[#00E5FF]">
                    Broadcast<span className="text-white">IQ</span>
                  </div>
                </div>

                {/* Graphic Rendering Overlay inside safe area */}
                <div className="z-10 w-full px-6 pb-2">
                  {selectedAsset.type === 'breaking-banner' ? (
                    /* Breaking Banner */
                    <div className="w-full bg-[#EF4444] text-white p-3 rounded-lg shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span>BREAKING NEWS BULLETIN</span>
                      </div>
                      <h3 className="text-sm font-bold text-white mt-0.5 uppercase tracking-tight">
                        {selectedAsset.headline}
                      </h3>
                      <p className="text-xs text-white/90 mt-0.5 font-medium">
                        {selectedAsset.subline}
                      </p>
                    </div>
                  ) : selectedAsset.type === 'ticker' ? (
                    /* Ticker */
                    <div className="w-full bg-[#131A26] border-y border-[#1E293B] p-2 flex items-center gap-3">
                      <span className="bg-[#00E5FF] text-[#0B0F17] font-bold px-2 py-0.5 rounded text-[10px] font-mono">
                        HEADLINES
                      </span>
                      <p className="text-xs text-[#F8FAFC] font-medium truncate">
                        {selectedAsset.headline}
                      </p>
                    </div>
                  ) : (
                    /* Standard Lower-Third */
                    <div className="max-w-md bg-black/85 border-l-4 border-[#14B8A6] rounded-r-lg shadow-2xl p-3 animate-in slide-in-from-bottom-2 duration-200">
                      <div className="text-[10px] font-mono text-[#00E5FF] font-semibold uppercase tracking-wider">
                        {selectedAsset.storyTag || 'LIVE COVERAGE'}
                      </div>
                      <h3 className="text-sm font-bold text-[#F8FAFC] tracking-wide uppercase">
                        {selectedAsset.headline}
                      </h3>
                      <p className="text-xs text-[#94A3B8] font-normal mt-0.5">
                        {selectedAsset.subline}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* C. RIGHT — EDITING AND APPROVAL PANEL (~25% - 3 of 12 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <Card
            title="Graphic Properties & Review"
            subtitle={`Version ${selectedAsset.version}`}
            badge={
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                  selectedAsset.status === 'ON-AIR'
                    ? 'bg-[#00E5FF]/20 text-[#00E5FF]'
                    : selectedAsset.status === 'APPROVED'
                      ? 'bg-[#10B981]/20 text-[#10B981]'
                      : selectedAsset.status === 'PENDING'
                        ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                        : 'bg-[#64748B]/20 text-[#94A3B8]'
                }`}
              >
                {selectedAsset.status}
              </span>
            }
          >
            <div className="space-y-3 text-xs">
              {/* Editable Headline */}
              <div>
                <label className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                  Graphic Headline
                </label>
                <Input
                  value={selectedAsset.headline}
                  onChange={(e) =>
                    updateAsset(selectedAsset.id, { headline: e.target.value })
                  }
                />
              </div>

              {/* Editable Subline */}
              <div>
                <label className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                  Descriptor / Subtitle
                </label>
                <Input
                  value={selectedAsset.subline}
                  onChange={(e) =>
                    updateAsset(selectedAsset.id, { subline: e.target.value })
                  }
                />
              </div>

              {/* Story Binding */}
              <div>
                <label className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                  Story Binding
                </label>
                <Input
                  value={selectedAsset.storyTag}
                  onChange={(e) =>
                    updateAsset(selectedAsset.id, { storyTag: e.target.value })
                  }
                />
              </div>

              {/* Graphic Category */}
              <div>
                <label className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                  Asset Category
                </label>
                <select
                  value={selectedAsset.type}
                  onChange={(e) =>
                    updateAsset(selectedAsset.id, {
                      type: e.target.value as GraphicAsset['type'],
                    })
                  }
                  className="w-full bg-[#172033] text-xs text-[#F8FAFC] border border-[#1E293B] rounded-lg p-2 outline-none cursor-pointer"
                >
                  <option value="lower-third">Lower-Third</option>
                  <option value="breaking-banner">Breaking News Banner</option>
                  <option value="ticker">News Ticker</option>
                  <option value="statistic">Statistic Card</option>
                </select>
              </div>

              {/* Approval Audit Trail */}
              <div className="p-2.5 rounded-lg bg-[#172033] border border-[#1E293B] space-y-1 text-[11px]">
                <div className="flex justify-between text-[#64748B]">
                  <span>Generated:</span>
                  <span className="font-mono text-[#F8FAFC]">{selectedAsset.createdAt}</span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>Sign-Off:</span>
                  <span className="text-[#00E5FF]">{selectedAsset.approvedBy || 'Pending Review'}</span>
                </div>
              </div>

              {/* Revision note prompt if toggled */}
              {showRevisionInput && (
                <div className="p-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30 space-y-2">
                  <span className="text-[11px] font-semibold text-[#F59E0B] block">
                    Revision Comment:
                  </span>
                  <Input
                    placeholder="e.g. Correct spelling of council member..."
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="warning"
                      size="sm"
                      onClick={() => handleRevision(selectedAsset.id)}
                      className="w-full"
                    >
                      Submit Revision
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowRevisionInput(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Human-in-the-Loop Decision Buttons */}
              <div className="pt-2 border-t border-[#1E293B] space-y-2">
                <Button
                  variant="approved"
                  size="md"
                  onClick={() => handleApprove(selectedAsset.id)}
                  icon={<CheckCircle2Icon size={14} />}
                  className="w-full font-semibold"
                >
                  Approve for Air
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowRevisionInput(true)}
                    icon={<AlertTriangleIcon size={13} className="text-[#F59E0B]" />}
                    className="flex-1"
                  >
                    Request Revision
                  </Button>

                  <Button
                    variant="alert"
                    size="sm"
                    onClick={() => handleReject(selectedAsset.id)}
                    icon={<XIcon size={13} />}
                    className="px-2.5"
                    title="Reject Asset"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
