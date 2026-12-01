import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { useBroadcastStore } from '../../services/broadcastStore.tsx';
import { Card } from '../common/Card.tsx';
import { Badge } from '../common/Badge.tsx';
import {
  ClockIcon,
  TvIcon,
  PlayIcon,
  PauseIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

type StoryStatus = 'ACTIVE' | 'INTERRUPTED' | 'RESUMED';

interface StoryData {
  id: string;
  headline: string;
  status: StoryStatus;
  totalAirtime: string;
  channels: string[];
  personnel: string[];
  interruptionDuration: string;
  narrativeBefore: string;
  newInfoReceived: string;
  narrativeResumption: string;
  timelineSegments: {
    id: string;
    label: string;
    timeRange: string;
    type: 'progression' | 'interruption' | 'resumption';
    summary: string;
  }[];
  quotes: {
    id: string;
    speaker: string;
    role: string;
    timestamp: string;
    text: string;
    audioDuration: string;
  }[];
}

const STORIES_STORE: Record<string, StoryData> = {
  'story-1': {
    id: 'story-1',
    headline: 'Karnataka Cabinet Clears ₹15,611 Cr Namma Metro Phase 3 ORR Corridor',
    status: 'RESUMED',
    totalAirtime: '00:24:18',
    channels: ['DD-SDI-01 (Karnataka Desk)', 'DD NEWS NATIONAL', 'BENGALURU LIVE STREAM'],
    personnel: ['Priya Swaminathan (Studio Anchor)', 'Rohan Sengupta (Vidhana Soudha Correspondent)'],
    interruptionDuration: '00:04:12',
    narrativeBefore:
      'Initial coverage centered on the contentious 5-hour cabinet floor debate over central equity financing, BMRCL revised DPR, and land acquisition concerns near Bellandur.',
    newInfoReceived:
      'During the brief breaking IMD Yellow Alert weather interruption, Chief Minister signed a side-letter protocol guaranteeing zero residential displacement along Phase 3A.',
    narrativeResumption:
      'Coverage resumed with full unanimous passage confirmed (11-0) and immediate reaction from ORR Companies Association (ORRCA) endorsing the integrated transit line.',
    timelineSegments: [
      {
        id: 'seg-1',
        label: 'Initial Cabinet Floor Review',
        timeRange: '10:30 - 10:48',
        type: 'progression',
        summary: 'Anchor Priya Swaminathan summarized state equity ratios and BMRCL DPR cost revisions.',
      },
      {
        id: 'seg-2',
        label: 'IMD Rain Flash Bulletin Interruption',
        timeRange: '10:48 - 10:52',
        type: 'interruption',
        summary: 'Broadcast cut away for emergency weather bulletin in Bengaluru South & East (4m 12s duration).',
      },
      {
        id: 'seg-3',
        label: 'Coverage Resumed & Cabinet 11-0 Vote Call',
        timeRange: '10:52 - 11:05',
        type: 'resumption',
        summary: 'Returned directly to Vidhana Soudha press room for official clearance confirmation.',
      },
    ],
    quotes: [
      {
        id: 'q-1',
        speaker: 'Rohan Sengupta',
        role: 'State Bureau Chief',
        timestamp: '20:10:46',
        text: 'The cabinet has voted unanimously. Funding for 31 elevated stations and the 44.65 km Outer Ring Road corridor is officially approved.',
        audioDuration: '0:22',
      },
      {
        id: 'q-2',
        speaker: 'Anand Kulkarni',
        role: 'ORRCA President',
        timestamp: '20:12:23',
        text: 'Over 6.5 lakh tech commuters directly benefit. Feeder electric bus bays at Kadubeesanahalli will redefine ORR traffic flow.',
        audioDuration: '0:28',
      },
    ],
  },
  'story-2': {
    id: 'story-2',
    headline: 'Lok Sabha Clears Digital Infrastructure Bill; RBI Holds Repo Rate at 6.5%',
    status: 'ACTIVE',
    totalAirtime: '00:15:30',
    channels: ['DD-SDI-02 (Sansad Feed)', 'MINT STREET ECONOMY'],
    personnel: ['Vikram Malhotra (Parliament Bureau)', 'Deepak Narayanan (Mumbai RBI Desk)'],
    interruptionDuration: 'None',
    narrativeBefore:
      'Began with debate on data fiduciary compliance timelines before Lok Sabha passed the framework by voice vote.',
    newInfoReceived:
      'RBI Monetary Policy Committee voted 5-1 to maintain the benchmark lending rate at 6.50% while raising FY26 GDP growth estimate to 7.2%.',
    narrativeResumption:
      'Developing live economic synthesis; BSE Sensex rallied 482 points in late afternoon trading.',
    timelineSegments: [
      {
        id: 'seg-w1',
        label: 'Parliamentary Debate & Voice Vote',
        timeRange: '18:00 - 18:25',
        type: 'progression',
        summary: 'IT Minister moved the data framework bill following standing committee recommendations.',
      },
      {
        id: 'seg-w2',
        label: 'Mint Street MPC Announcement',
        timeRange: '18:25 - Present',
        type: 'progression',
        summary: 'Governor Shaktikanta Das address telecast live from RBI Mumbai headquarters.',
      },
    ],
    quotes: [
      {
        id: 'qw-1',
        speaker: 'Shaktikanta Das',
        role: 'RBI Governor',
        timestamp: '18:01:09',
        text: 'The Indian financial sector remains resilient with strong capital buffers. Inflation is moderating into our targeted four percent band.',
        audioDuration: '0:34',
      },
    ],
  },
};

export const StoryContextView: React.FC<ModuleViewProps> = () => {
  const { sendDispatchToDisplayStudio } = useBroadcastStore();

  const [selectedStoryId, setSelectedStoryId] = useState<string>('story-1');
  const [activeStory, setActiveStory] = useState<StoryData>(STORIES_STORE['story-1']);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('seg-3');
  const [playingQuoteId, setPlayingQuoteId] = useState<string | null>(null);

  const handleSelectStory = (storyId: string) => {
    setSelectedStoryId(storyId);
    const story = STORIES_STORE[storyId];
    setActiveStory(story);
    setSelectedSegmentId(story.timelineSegments[0]?.id || '');
  };

  const handleStatusChange = (newStatus: StoryStatus) => {
    setActiveStory((prev) => ({ ...prev, status: newStatus }));
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto select-none font-sans">
      {/* A. STORY HEADER */}
      <div className="p-4 bg-[#FFFFFF] border border-[#D9D4C7] rounded-xl space-y-3 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Story Selector & Headline */}
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#78838D]">Select News Dossier:</span>
              <select
                value={selectedStoryId}
                onChange={(e) => handleSelectStory(e.target.value)}
                className="bg-[#F3F0E8] text-xs font-semibold text-[#167D78] border border-[#D9D4C7] rounded-lg px-2.5 py-1 outline-none cursor-pointer focus:border-[#167D78]"
              >
                <option value="story-1">Namma Metro Phase 3 (₹15,611 Cr Clearance)</option>
                <option value="story-2">Parliament Data Bill & RBI Rate Decision</option>
              </select>
            </div>
            <h2 className="text-lg font-serif font-bold text-[#101820] tracking-tight">
              {activeStory.headline}
            </h2>
          </div>

          {/* Interactive Lifecycle Status Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F3F0E8] rounded-lg border border-[#D9D4C7] shrink-0">
            <span className="text-[11px] text-[#78838D] px-2 font-mono">STATUS:</span>
            {(['ACTIVE', 'INTERRUPTED', 'RESUMED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                className={`text-xs px-2.5 py-1 rounded font-mono font-medium transition-all cursor-pointer ${
                  activeStory.status === st
                    ? st === 'ACTIVE'
                      ? 'bg-[#167D78] text-white shadow-xs'
                      : st === 'INTERRUPTED'
                      ? 'bg-[#C9423A] text-white shadow-xs'
                      : 'bg-[#E6A23C] text-[#101820] font-bold shadow-xs'
                    : 'text-[#65717D] hover:bg-[#EAE5D9]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Dossier Metadata Strip */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#D9D4C7] text-xs text-[#78838D]">
          <div className="flex items-center gap-1.5 font-mono">
            <ClockIcon size={13} className="text-[#167D78]" />
            <span className="text-[#65717D]">Total Airtime:</span>
            <span className="font-semibold text-[#101820]">{activeStory.totalAirtime}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <span className="text-[#65717D]">Interruption Duration:</span>
            <span
              className={`font-semibold ${
                activeStory.interruptionDuration !== 'None'
                  ? 'text-[#C9423A]'
                  : 'text-[#167D78]'
              }`}
            >
              {activeStory.interruptionDuration}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#65717D]">Personnel:</span>
            <span className="text-[#101820] font-medium">{activeStory.personnel.join(' • ')}</span>
          </div>
        </div>
      </div>

      {/* B. THREE-PHASE VISUAL TIMELINE */}
      <Card
        title="Visual Story Progression Timeline"
        subtitle="Progression, Interruption & Resumption Axis"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeStory.timelineSegments.map((seg, idx) => {
              const isSelected = selectedSegmentId === seg.id;
              const isInterruption = seg.type === 'interruption';
              const isResumption = seg.type === 'resumption';

              return (
                <div
                  key={seg.id}
                  onClick={() => setSelectedSegmentId(seg.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? isInterruption
                        ? 'bg-[#C9423A]/10 border-[#C9423A] ring-1 ring-[#C9423A]'
                        : isResumption
                        ? 'bg-[#167D78]/10 border-[#167D78] ring-1 ring-[#167D78]'
                        : 'bg-[#FAF8F3] border-[#167D78] ring-1 ring-[#167D78]'
                      : 'bg-[#FFFFFF] border-[#D9D4C7] hover:border-[#78838D]'
                  }`}
                >
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#D9D4C7]">
                    <span className="font-mono text-[11px] font-bold text-[#78838D]">
                      PHASE 0{idx + 1}
                    </span>
                    <Badge
                      variant={
                        isInterruption
                          ? 'critical'
                          : isResumption
                          ? 'approved'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {seg.type.toUpperCase()}
                    </Badge>
                  </div>

                  <h4 className="font-bold text-sm text-[#101820] tracking-tight">
                    {seg.label}
                  </h4>
                  <span className="font-mono text-xs text-[#78838D] block mt-0.5">
                    {seg.timeRange}
                  </span>

                  <p className="text-xs text-[#65717D] mt-2 leading-relaxed">
                    {seg.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* C. NARRATIVE DELTA & VERIFIED SOUNDBITES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Narrative Delta (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card
            title="Narrative Delta Analysis"
            subtitle="Before vs. During Interruption vs. Resumption"
          >
            <div className="space-y-3 text-xs">
              {/* 1. Before */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#D9D4C7] space-y-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2Icon size={15} className="text-[#78838D]" />
                  <span className="font-semibold text-[#101820] uppercase text-[11px] font-mono">
                    1. Established Narrative Before Interruption
                  </span>
                </div>
                <p className="text-[#101820] leading-relaxed">
                  {activeStory.narrativeBefore}
                </p>
              </div>

              {/* 2. Changed During */}
              <div className="p-3.5 rounded-xl bg-[#E6A23C]/10 border border-[#E6A23C]/40 space-y-1.5">
                <div className="flex items-center gap-2">
                  <AlertTriangleIcon size={15} className="text-[#E6A23C]" />
                  <span className="font-semibold text-[#96630E] uppercase text-[11px] font-mono">
                    2. New Facts Received During Interruption
                  </span>
                </div>
                <p className="text-[#101820] leading-relaxed font-medium">
                  {activeStory.newInfoReceived}
                </p>
              </div>

              {/* 3. Synthesized Resumption */}
              <div className="p-3.5 rounded-xl bg-[#167D78]/10 border border-[#167D78]/40 space-y-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2Icon size={15} className="text-[#167D78]" />
                  <span className="font-semibold text-[#167D78] uppercase text-[11px] font-mono">
                    3. Synthesized Narrative Upon Resumption
                  </span>
                </div>
                <p className="text-[#101820] leading-relaxed">
                  {activeStory.narrativeResumption}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Key Quotes & Soundbites (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            title="Verified Quotes & Soundbites"
            subtitle={`${activeStory.quotes.length} source soundbites`}
          >
            <div className="space-y-3 text-xs">
              {activeStory.quotes.map((quote) => {
                const isPlaying = playingQuoteId === quote.id;

                return (
                  <div
                    key={quote.id}
                    className="p-3 rounded-xl bg-[#FAF8F3] border border-[#D9D4C7] space-y-2 hover:border-[#167D78] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#101820]">{quote.speaker}</span>
                        <span className="text-[#78838D] text-[11px]">({quote.role})</span>
                      </div>
                      <span className="font-mono text-[#78838D] text-[11px]">{quote.timestamp}</span>
                    </div>

                    <p className="text-[#101820] italic leading-relaxed text-xs">
                      "{quote.text}"
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-[#D9D4C7]">
                      {/* Audio Playback button */}
                      <button
                        onClick={() => setPlayingQuoteId(isPlaying ? null : quote.id)}
                        className="flex items-center gap-1.5 text-xs text-[#167D78] hover:text-[#12635F] px-2 py-1 rounded bg-[#FFFFFF] border border-[#D9D4C7] cursor-pointer"
                      >
                        {isPlaying ? <PauseIcon size={11} /> : <PlayIcon size={11} />}
                        <span className="font-mono text-[11px] font-bold">{quote.audioDuration} Soundbite</span>
                      </button>

                      {/* Send to Display Studio */}
                      <button
                        onClick={() =>
                          sendDispatchToDisplayStudio({
                            id: `quote-${quote.id}`,
                            reporterId: 'rep-quote',
                            reporterName: quote.speaker,
                            location: 'Story Context / Vidhana Soudha',
                            timestamp: quote.timestamp,
                            storyTag: activeStory.headline.slice(0, 36),
                            summary: quote.text.slice(0, 48),
                            textUpdate: quote.text,
                            status: 'active',
                          })
                        }
                        className="text-[11px] text-[#65717D] hover:text-[#167D78] flex items-center gap-1 cursor-pointer"
                        title="Send quote to Display Studio as lower-third graphic"
                      >
                        <TvIcon size={12} />
                        <span>Send to Display Studio</span>
                      </button>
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
