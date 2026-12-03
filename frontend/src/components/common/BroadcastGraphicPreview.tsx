import React from 'react';
import type { GraphicAsset } from '../../services/broadcastStore.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export interface BroadcastGraphicPreviewProps {
  asset: GraphicAsset;
  showSafeGuides: boolean;
  backdropTheme?: 'studio' | 'newsroom' | 'dark';
  compact?: boolean;
}

export const BroadcastGraphicPreview: React.FC<BroadcastGraphicPreviewProps> = ({
  asset,
  showSafeGuides,
  backdropTheme = 'studio',
  compact = false,
}) => {
  const { t } = useI18n();

  const backdropStyle =
    backdropTheme === 'studio'
      ? 'bg-gradient-to-br from-[#060A12] via-[#0F172A] to-[#132238]'
      : backdropTheme === 'newsroom'
        ? 'bg-gradient-to-tr from-[#0B111C] via-[#111C2D] to-[#16283B]'
        : 'bg-[#070B12]';

  return (
    <div
      className={`relative aspect-video w-full rounded-xl overflow-hidden border border-[#222E42] flex flex-col justify-between ${
        compact ? 'p-2.5' : 'p-4'
      } select-none ${backdropStyle}`}
    >
      {/* Subtle studio camera horizon lines */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, rgba(20, 184, 166, 0.28), transparent 45%), radial-gradient(circle at 80% 75%, rgba(245, 158, 11, 0.14), transparent 40%)',
        }}
      />

      {/* 1. Action-Safe Area Guide (90%) */}
      {showSafeGuides && (
        <div className="absolute inset-[5%] border border-dashed border-[#22D3EE]/30 rounded pointer-events-none flex items-start justify-start">
          <span className="text-[9px] font-mono text-[#22D3EE]/60 px-1.5 py-0.5 bg-black/40 rounded-br">
            {t.display.actionSafeLabel}
          </span>
        </div>
      )}

      {/* 2. Title-Safe Area Guide (80%) */}
      {showSafeGuides && (
        <div className="absolute inset-[10%] border border-dotted border-[#F59E0B]/35 rounded pointer-events-none flex items-end justify-end">
          <span className="text-[9px] font-mono text-[#F59E0B]/70 px-1.5 py-0.5 bg-black/40 rounded-tl">
            {t.display.titleSafeLabel}
          </span>
        </div>
      )}

      {/* Monitor Top Channel Bug & Program Bus State */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold tracking-wide flex items-center gap-1.5 border ${
              asset.status === 'ON-AIR'
                ? 'bg-[#DC2626] border-[#EF4444] text-white'
                : 'bg-[#090E17]/85 border-[#222E42] text-[#E2E8F0]'
            }`}
          >
            {asset.status === 'ON-AIR' && (
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            )}
            {asset.status === 'ON-AIR' ? t.display.pgmOnAir : t.display.previewBus}
          </span>
          {!compact && (
            <span className="text-[10px] text-[#94A3B8] font-mono bg-[#090E17]/70 px-2 py-0.5 rounded border border-[#222E42]">
              1080i50 • 16:9
            </span>
          )}
        </div>

        <div className="px-2.5 py-0.5 rounded bg-[#090E17]/85 border border-[#222E42] font-mono font-bold text-xs tracking-tight text-[#F8FAFC]">
          Broadcast<span className="text-[#14B8A6]">IQ</span>
          <span className="ml-1.5 text-[9px] text-[#F59E0B] font-semibold">{t.display.brandRegion}</span>
        </div>
      </div>

      {/* Rendered Graphic inside TV Title-Safe Margin */}
      <div className={`z-10 w-full ${compact ? 'px-3 pb-1.5' : 'px-[8%] pb-[4%]'}`}>
        {asset.type === 'breaking-banner' ? (
          /* Full-Width National TV Breaking Banner */
          <div className="w-full rounded-md overflow-hidden shadow-2xl border border-[#EF4444]/60">
            <div className="bg-[#DC2626] px-3 py-1 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-white tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span>{t.display.breakingNews}</span>
              </div>
              <span className="text-[10px] font-mono text-white/90 uppercase">
                {asset.storyTag}
              </span>
            </div>
            <div className="bg-[#0B111C]/95 px-3.5 py-2.5 border-l-4 border-[#DC2626]">
              <h3
                className={`${
                  compact ? 'text-xs' : 'text-sm sm:text-base'
                } font-bold text-[#F8FAFC] leading-snug tracking-tight`}
              >
                {asset.headline}
              </h3>
              <p className="text-[11px] text-[#CBD5E1] mt-0.5 line-clamp-2">{asset.subline}</p>
            </div>
          </div>
        ) : asset.type === 'ticker' ? (
          /* National Broadcast Bottom Crawling Ticker */
          <div className="w-full bg-[#0B111C]/95 border-y border-[#14B8A6]/60 rounded-sm overflow-hidden flex items-stretch shadow-xl">
            <div className="bg-[#DC2626] text-white font-mono font-bold px-2.5 py-1.5 text-[10px] uppercase tracking-wider shrink-0 flex items-center">
              {t.display.newsWire}
            </div>
            <div className="flex-1 overflow-hidden py-1.5 px-3 flex items-center">
              <div className="animate-broadcast-ticker text-xs font-medium text-[#F8FAFC]">
                <span className="pr-10">{asset.headline}</span>
                <span className="pr-10 text-[#14B8A6]">•</span>
                <span className="pr-10">{asset.headline}</span>
              </div>
            </div>
          </div>
        ) : asset.type === 'statistic' ? (
          /* Key Figure / Statistic Slate */
          <div className="max-w-md bg-[#0B111C]/95 border border-[#222E42] border-t-4 border-t-[#F59E0B] rounded-lg shadow-2xl p-3">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#F59E0B] mb-1">
              <span>{t.display.dataBrief} • {asset.storyTag}</span>
              <span className="text-[#14B8A6]">{t.display.verifiedBadge}</span>
            </div>
            <h3
              className={`${
                compact ? 'text-sm' : 'text-lg'
              } font-serif font-bold text-[#F8FAFC] tracking-tight`}
            >
              {asset.headline}
            </h3>
            <p className="text-xs text-[#CBD5E1] mt-1">{asset.subline}</p>
          </div>
        ) : asset.type === 'location-card' ? (
          /* Bureau Location Bug */
          <div className="inline-flex items-center gap-3 bg-[#0B111C]/95 border border-[#14B8A6]/50 rounded-md px-3.5 py-2 shadow-2xl">
            <span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6]" />
            <div>
              <div className="text-[10px] font-mono text-[#14B8A6] uppercase font-bold tracking-wider">
                {t.display.liveBureauLink} • {asset.storyTag}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#F8FAFC]">{asset.headline}</div>
              <div className="text-[11px] text-[#94A3B8]">{asset.subline}</div>
            </div>
          </div>
        ) : (
          /* Professional Broadcast Lower-Third Strap */
          <div className="max-w-lg rounded-r-md overflow-hidden shadow-2xl border border-[#222E42]">
            <div className="bg-[#14B8A6] px-3 py-0.5 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#090E17] uppercase tracking-wider">
                {asset.category} • {asset.storyTag}
              </span>
              <span className="text-[9px] font-mono font-bold text-[#090E17]/80">{t.display.liveBadge}</span>
            </div>
            <div className="bg-[#0B111C]/95 border-l-4 border-[#14B8A6] px-3.5 py-2">
              <h3
                className={`${
                  compact ? 'text-xs' : 'text-sm sm:text-base'
                } font-bold text-[#F8FAFC] tracking-wide uppercase truncate`}
              >
                {asset.headline}
              </h3>
              <p className="text-[11px] text-[#CBD5E1] mt-0.5 truncate">{asset.subline}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
