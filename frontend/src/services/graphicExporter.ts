/**
 * BroadcastIQ — Client-Side 1920x1080 Broadcast Slate PNG & Cue Sheet Exporter
 */

import type { GraphicAsset } from '../services/broadcastStore.tsx';

export function exportBroadcastGraphicPng(asset: GraphicAsset): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Transparent background with subtle studio dark frame or clean broadcast key matte
  ctx.fillStyle = '#090E17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top corner bug
  ctx.fillStyle = '#101724';
  ctx.fillRect(1480, 72, 280, 64);
  ctx.strokeStyle = '#14B8A6';
  ctx.lineWidth = 2;
  ctx.strokeRect(1480, 72, 280, 64);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.fillText('BroadcastIQ', 1508, 114);
  ctx.fillStyle = '#14B8A6';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('LIVE', 1692, 112);

  // Graphic placement inside 80% TV title-safe area (margin ~192px)
  const safeLeft = 192;
  const safeWidth = 1536;

  if (asset.type === 'breaking-banner') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(safeLeft, 760, safeWidth, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`BREAKING NEWS  •  ${asset.storyTag.toUpperCase()}`, safeLeft + 28, 796);

    ctx.fillStyle = '#0B111C';
    ctx.fillRect(safeLeft, 814, safeWidth, 146);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(safeLeft, 814, 12, 146);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 42px Inter, sans-serif';
    ctx.fillText(asset.headline.slice(0, 56), safeLeft + 36, 876);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 28px Inter, sans-serif';
    ctx.fillText(asset.subline.slice(0, 78), safeLeft + 36, 926);
  } else if (asset.type === 'ticker') {
    ctx.fillStyle = '#0B111C';
    ctx.fillRect(0, 940, 1920, 84);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 940, 260, 84);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('NEWS WIRE', 48, 992);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 28px Inter, sans-serif';
    ctx.fillText(asset.headline.slice(0, 95), 290, 992);
  } else if (asset.type === 'statistic') {
    ctx.fillStyle = '#0B111C';
    ctx.fillRect(safeLeft, 720, 1020, 220);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(safeLeft, 720, 1020, 10);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`DATA BRIEF • ${asset.storyTag.toUpperCase()}`, safeLeft + 32, 774);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(asset.headline.slice(0, 40), safeLeft + 32, 842);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 28px Inter, sans-serif';
    ctx.fillText(asset.subline.slice(0, 64), safeLeft + 32, 898);
  } else {
    // Lower third / location card
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(safeLeft, 770, 980, 44);
    ctx.fillStyle = '#090E17';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${asset.category.toUpperCase()}  •  ${asset.storyTag.toUpperCase()}`, safeLeft + 24, 800);

    ctx.fillStyle = '#0B111C';
    ctx.fillRect(safeLeft, 814, 980, 136);
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(safeLeft, 814, 10, 136);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 42px Inter, sans-serif';
    ctx.fillText(asset.headline.slice(0, 40), safeLeft + 32, 874);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 26px Inter, sans-serif';
    ctx.fillText(asset.subline.slice(0, 62), safeLeft + 32, 922);
  }

  const link = document.createElement('a');
  const safeName = asset.headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  link.download = `broadcastiq-${asset.type}-${safeName || asset.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function exportGraphicCueJson(asset: GraphicAsset): void {
  const payload = {
    system: 'BroadcastIQ Display Studio',
    exportedAt: new Date().toISOString(),
    resolution: '1920x1080',
    asset,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `broadcastiq-cue-${asset.id}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
