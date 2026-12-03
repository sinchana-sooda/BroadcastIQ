import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore, type GraphicAsset } from '../../services/broadcastStore.tsx';
import { exportBroadcastGraphicPng, exportGraphicCueJson } from '../../services/graphicExporter.ts';
import { STORY_CONTEXT_RECORDS } from '../../data/demoFeeds.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import { ConfirmDialog } from '../common/ConfirmDialog.tsx';
import { BroadcastGraphicPreview } from '../common/BroadcastGraphicPreview.tsx';
import {
  TvIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
  XIcon,
  DownloadIcon,
  RadioIcon,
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
    createGraphicAsset,
    approveAssetForAir,
    takeAssetOnAir,
    requestAssetRevision,
    rejectAsset,
    updateAsset,
    liveEvents,
    jumpToBroadcastMoment,
    showToast,
  } = useBroadcastStore();
  const { t } = useI18n();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'ON-AIR' | 'DRAFT'>('ALL');
  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(true);
  const [backdropTheme, setBackdropTheme] = useState<'studio' | 'newsroom' | 'dark'>('studio');
  const [revisionNote, setRevisionNote] = useState('');
  const [showRevisionInput, setShowRevisionInput] = useState(false);
  const [rejectConfirmId, setRejectConfirmId] = useState<string | null>(null);

  const selectedAsset: GraphicAsset =
    graphicAssets.find((a) => a.id === selectedAssetId) ||
    graphicAssets[0] || {
      id: 'empty',
      type: 'lower-third',
      headline: t.display.noAssetHeadline,
      subline: t.display.noAssetSubline,
      storyTag: 'BroadcastIQ',
      category: 'Lower Third',
      status: 'DRAFT',
      createdAt: '20:00:00',
      version: 1,
    };

  const filteredAssets = graphicAssets.filter((a) => {
    if (statusFilter === 'ALL') return true;
    return a.status === statusFilter;
  });

  const isEmptyAsset = selectedAsset.id === 'empty';

  const handleCreateFromStory = (storyId: string) => {
    const story = STORY_CONTEXT_RECORDS[storyId];
    if (!story) return;
    createGraphicAsset({
      type: 'breaking-banner',
      headline: story.headline.toUpperCase(),
      subline: story.narrativeResumption.slice(0, 90),
      storyTag: story.id.replace('story-', '').toUpperCase(),
      category: 'Breaking News',
      status: 'PENDING',
      sourcePresetId: story.presetId,
      sourceTimeSeconds: story.originTimeSeconds,
    });
    showToast(t.display.toastGeneratedFromStory);
  };

  return (
    <div className="space-y-4 max-w-[1560px] mx-auto">
      <ConfirmDialog
        isOpen={rejectConfirmId !== null}
        title={t.app.confirmTitle}
        description={t.display.confirmRejectBody}
        confirmLabel={t.display.rejectAsset}
        cancelLabel={t.app.confirmCancel}
        variant="alert"
        onConfirm={() => {
          if (rejectConfirmId) rejectAsset(rejectConfirmId);
          setRejectConfirmId(null);
        }}
        onCancel={() => setRejectConfirmId(null)}
      />

      {/* Editorial Control Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 bg-[#101724] border border-[#222E42] rounded-xl shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/35 flex items-center justify-center text-[#14B8A6]">
            <TvIcon size={17} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-semibold text-[#F8FAFC]">{t.display.title}</h1>
              <Badge variant="cyan" size="sm">
                1080i50 • 16:9 SAFE
              </Badge>
            </div>
            <p className="text-xs text-[#94A3B8]">{t.display.subtitle}</p>
          </div>
        </div>

        {/* Quick Import from Live Event or Story */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t.app.generateFromStory}
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                handleCreateFromStory(e.target.value);
                e.target.value = '';
              }
            }}
            className="bg-[#0B111C] text-xs text-[#E2E8F0] border border-[#222E42] rounded-lg px-2.5 py-1.5 outline-none cursor-pointer focus:border-[#14B8A6]"
          >
            <option value="">{t.display.importStoryHeadline}</option>
            {Object.values(STORY_CONTEXT_RECORDS).map((st) => (
              <option key={st.id} value={st.id}>
                {st.headline.slice(0, 48)}
              </option>
            ))}
          </select>

          {liveEvents[0] && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const ev = liveEvents[0];
                createGraphicAsset({
                  type: ev.priority === 'critical' ? 'breaking-banner' : 'lower-third',
                  headline: ev.title.toUpperCase(),
                  subline: ev.description.slice(0, 90),
                  storyTag: ev.source,
                  category: ev.priority === 'critical' ? 'Breaking News' : 'Live Event',
                  status: 'PENDING',
                  sourcePresetId: ev.presetId,
                  sourceTimeSeconds: ev.timeSeconds,
                });
                showToast(t.display.toastImportedEvent);
              }}
              icon={<RadioIcon size={12} />}
            >
              {t.display.latestLiveEvent}
            </Button>
          )}
        </div>
      </div>

      {/* Main Three-Column Layout: Queue (3 cols) | 16:9 Canvas (6 cols) | Properties & Review (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* A. ASSET QUEUE */}
        <div className="lg:col-span-3 space-y-3">
          <Card
            title={t.display.assetQueue}
            subtitle={`${filteredAssets.length}`}
            actions={
              <button
                onClick={() => {
                  createGraphicAsset({
                    type: 'lower-third',
                    headline: 'NEW BROADCAST STRAP',
                    subline: 'Speaker designation or bulletin summary',
                    storyTag: 'National Desk',
                    category: 'Lower Third',
                    status: 'DRAFT',
                  });
                }}
                className="text-xs text-[#14B8A6] hover:underline font-medium cursor-pointer"
              >
                {t.display.newAsset}
              </button>
            }
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1 pb-2 border-b border-[#222E42] text-[10px] font-mono">
                {(['ALL', 'PENDING', 'APPROVED', 'ON-AIR', 'DRAFT'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-[#14B8A6] text-[#090E17] font-bold'
                        : 'text-[#94A3B8] hover:bg-[#161F30]'
                    }`}
                  >
                    {tab === 'ALL'
                      ? t.display.filterAll
                      : tab === 'PENDING'
                        ? t.display.filterPending
                        : tab === 'APPROVED'
                          ? t.display.filterApproved
                          : tab === 'ON-AIR'
                            ? t.display.filterOnAir
                            : t.display.filterDraft}
                  </button>
                ))}
              </div>

              <div className="h-[520px] overflow-y-auto space-y-2 pr-1 text-xs">
                {filteredAssets.map((asset) => {
                  const isSelected = selectedAsset.id === asset.id;

                  return (
                    <button
                      key={asset.id}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#161F30] border-[#14B8A6] ring-1 ring-[#14B8A6]/35'
                          : 'bg-[#0B111C] border-[#222E42] hover:border-[#32435E]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#222E42] text-[10px] font-mono">
                        <span className="text-[#94A3B8] uppercase">{asset.type}</span>
                        <Badge
                          variant={
                            asset.status === 'ON-AIR'
                              ? 'alert'
                              : asset.status === 'APPROVED'
                                ? 'approved'
                                : asset.status === 'PENDING'
                                  ? 'saffron'
                                  : 'neutral'
                          }
                          size="sm"
                        >
                          {asset.status}
                        </Badge>
                      </div>

                      <h4 className="font-semibold text-xs text-[#F8FAFC] truncate">
                        {asset.headline}
                      </h4>
                      <p className="text-[11px] text-[#94A3B8] truncate mt-0.5">
                        {asset.subline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* B. 16:9 BROADCAST PREVIEW CANVAS */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            title={t.display.programOutputPreview}
            actions={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() => setShowSafeGuides(!showSafeGuides)}
                  className={`px-2 py-1 rounded font-mono text-[11px] border transition-colors cursor-pointer ${
                    showSafeGuides
                      ? 'bg-[#14B8A6]/15 text-[#2DD4BF] border-[#14B8A6]/40'
                      : 'text-[#94A3B8] border-[#222E42] hover:text-white'
                  }`}
                >
                  {showSafeGuides ? t.display.safeGuidesOn : t.display.safeGuidesOff}
                </button>
                <select
                  aria-label={t.app.monitorBackdrop}
                  value={backdropTheme}
                  onChange={(e) =>
                    setBackdropTheme(e.target.value as 'studio' | 'newsroom' | 'dark')
                  }
                  className="bg-[#0B111C] text-[11px] text-[#F8FAFC] border border-[#222E42] rounded px-2 py-1 outline-none cursor-pointer"
                >
                  <option value="studio">{t.app.backdropStudio}</option>
                  <option value="newsroom">{t.app.backdropNewsroom}</option>
                  <option value="dark">{t.app.backdropDark}</option>
                </select>
              </div>
            }
          >
            <div className="space-y-4">
              <BroadcastGraphicPreview
                asset={selectedAsset}
                showSafeGuides={showSafeGuides}
                backdropTheme={backdropTheme}
              />

              {/* Export & Source Jump Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#222E42]">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isEmptyAsset}
                    onClick={() => {
                      exportBroadcastGraphicPng(selectedAsset);
                      showToast(t.display.toastExportedPng);
                    }}
                    icon={<DownloadIcon size={13} />}
                  >
                    {t.display.exportPng}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isEmptyAsset}
                    onClick={() => {
                      exportGraphicCueJson(selectedAsset);
                      showToast(t.display.toastExportedCue);
                    }}
                    icon={<DownloadIcon size={13} />}
                  >
                    {t.display.exportCueJson}
                  </Button>
                </div>

                {selectedAsset.sourcePresetId && typeof selectedAsset.sourceTimeSeconds === 'number' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      jumpToBroadcastMoment(
                        selectedAsset.sourcePresetId!,
                        selectedAsset.sourceTimeSeconds!
                      )
                    }
                    icon={<RadioIcon size={12} />}
                    className="text-[#22D3EE]"
                  >
                    {t.memory.openInLive} ({selectedAsset.sourceTimeSeconds}s)
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* C. EDITING & PRODUCER APPROVAL PANEL */}
        <div className="lg:col-span-3 space-y-3">
          <Card
            title={t.display.propertiesTitle}
            subtitle={`v${selectedAsset.version}`}
            badge={
              <Badge
                variant={
                  selectedAsset.status === 'ON-AIR'
                    ? 'alert'
                    : selectedAsset.status === 'APPROVED'
                      ? 'approved'
                      : selectedAsset.status === 'PENDING'
                        ? 'saffron'
                        : 'neutral'
                }
                size="sm"
              >
                {selectedAsset.status}
              </Badge>
            }
          >
            <div className="space-y-3 text-xs">
              <Input
                label={t.display.headlineLabel}
                value={selectedAsset.headline}
                disabled={isEmptyAsset}
                onChange={(e) =>
                  updateAsset(selectedAsset.id, { headline: e.target.value })
                }
              />

              <Input
                label={t.display.sublineLabel}
                value={selectedAsset.subline}
                disabled={isEmptyAsset}
                onChange={(e) =>
                  updateAsset(selectedAsset.id, { subline: e.target.value })
                }
              />

              <Input
                label={t.display.storyBindingLabel}
                value={selectedAsset.storyTag}
                disabled={isEmptyAsset}
                onChange={(e) =>
                  updateAsset(selectedAsset.id, { storyTag: e.target.value })
                }
              />

              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                  {t.display.templateTypeLabel}
                </label>
                <select
                  value={selectedAsset.type}
                  disabled={isEmptyAsset}
                  onChange={(e) =>
                    updateAsset(selectedAsset.id, {
                      type: e.target.value as GraphicAsset['type'],
                    })
                  }
                  className="w-full bg-[#0B111C] text-xs text-[#F8FAFC] border border-[#222E42] rounded-lg p-2 outline-none cursor-pointer focus:border-[#14B8A6]"
                >
                  <option value="lower-third">{t.display.templateLowerThird}</option>
                  <option value="breaking-banner">{t.display.templateBreakingBanner}</option>
                  <option value="ticker">{t.display.templateTicker}</option>
                  <option value="statistic">{t.display.templateStatistic}</option>
                  <option value="location-card">{t.display.templateLocationCard}</option>
                </select>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0B111C] border border-[#222E42] space-y-1 text-[11px]">
                <div className="flex justify-between text-[#94A3B8]">
                  <span>{t.display.createdLabel}:</span>
                  <span className="font-mono text-[#F8FAFC]">{selectedAsset.createdAt}</span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>{t.display.signOffLabel}:</span>
                  <span className="text-[#14B8A6] font-medium">
                    {selectedAsset.approvedBy || t.display.pendingReview}
                  </span>
                </div>
              </div>

              {showRevisionInput && (
                <div className="p-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/35 space-y-2">
                  <Input
                    placeholder={t.display.revisionCommentPlaceholder}
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="saffron"
                      size="sm"
                      onClick={() => {
                        requestAssetRevision(selectedAsset.id, revisionNote || undefined);
                        setRevisionNote('');
                        setShowRevisionInput(false);
                      }}
                      className="flex-1"
                    >
                      {t.display.submitRevision}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowRevisionInput(false)}
                    >
                      {t.display.cancel}
                    </Button>
                  </div>
                </div>
              )}

              {/* Producer Decision Controls */}
              <div className="pt-2 border-t border-[#222E42] space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="approved"
                    size="sm"
                    disabled={isEmptyAsset}
                    onClick={() => approveAssetForAir(selectedAsset.id)}
                    icon={<CheckCircle2Icon size={13} />}
                    className="w-full"
                  >
                    {t.display.approveForAir}
                  </Button>
                  <Button
                    variant="saffron"
                    size="sm"
                    disabled={isEmptyAsset}
                    onClick={() => takeAssetOnAir(selectedAsset.id)}
                    icon={<TvIcon size={13} />}
                    className="w-full"
                  >
                    {t.display.takeOnAir}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isEmptyAsset}
                    onClick={() => setShowRevisionInput(true)}
                    icon={<AlertTriangleIcon size={12} className="text-[#F59E0B]" />}
                    className="flex-1"
                  >
                    {t.display.requestRevision}
                  </Button>

                  <Button
                    variant="alert"
                    size="sm"
                    onClick={() => setRejectConfirmId(selectedAsset.id)}
                    icon={<XIcon size={12} />}
                    disabled={selectedAsset.id === 'empty'}
                  >
                    {t.display.rejectAsset}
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
