import React, { useState } from 'react';
import type { ConnectionStatus } from '../../types/system.ts';
import { Card } from '../common/Card.tsx';
import { Button } from '../common/Button.tsx';
import { Badge } from '../common/Badge.tsx';
import { Input } from '../common/Input.tsx';
import {
  DatabaseIcon,
  SearchIcon,
  PlayIcon,
  PauseIcon,
  SparklesIcon,
  FilterIcon,
  UserIcon,
} from '../icons/Icons.tsx';

export interface ModuleViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

interface EvidenceSnippet {
  id: string;
  speaker: string;
  speakerRole: string;
  channel: string;
  date: string;
  timestamp: string;
  transcriptRef: string;
  audioDuration: string;
  text: string;
  highlightWords: string[];
  type: 'quote' | 'ocr' | 'breaking';
}

const ARCHIVE_CORPUS: EvidenceSnippet[] = [
  {
    id: 'ev-1',
    speaker: 'Marcus Vance',
    speakerRole: 'City Hall Correspondent',
    channel: 'SDI-01 Main Broadcast',
    date: 'Nov 12, 2026',
    timestamp: '11:14:02',
    transcriptRef: 'TR-2026-11-12-004',
    audioDuration: '0:24',
    text: 'Sarah, the council has just voted unanimously 11 to 0 in favor of the $4.2 Billion capital investment package for transit modernization.',
    highlightWords: ['voted unanimously', '11 to 0', '$4.2 Billion', 'transit modernization'],
    type: 'quote',
  },
  {
    id: 'ev-2',
    speaker: 'Sarah Lin',
    speakerRole: 'Studio Anchor',
    channel: 'SDI-01 Main Broadcast',
    date: 'Nov 12, 2026',
    timestamp: '11:13:45',
    transcriptRef: 'TR-2026-11-12-003',
    audioDuration: '0:18',
    text: 'Good morning, we are tracking breaking developments from City Hall where the Metropolitan Transit Modernization Act was just put to a final vote.',
    highlightWords: ['breaking developments', 'City Hall', 'Metropolitan Transit Modernization Act'],
    type: 'breaking',
  },
  {
    id: 'ev-3',
    speaker: 'Elena Rostova',
    speakerRole: 'Transit Beat Reporter',
    channel: 'METRO-NEWS',
    date: 'Nov 12, 2026',
    timestamp: '11:08:42',
    transcriptRef: 'TR-2026-11-12-001',
    audioDuration: '0:31',
    text: 'Transit union representatives concluded morning shift protests outside Depot 4 after council leaders agreed to safety staffing ratios.',
    highlightWords: ['Transit union', 'Depot 4', 'safety staffing ratios'],
    type: 'quote',
  },
  {
    id: 'ev-4',
    speaker: 'David Thorne',
    speakerRole: 'Field Correspondent',
    channel: 'SDI-01 Main Broadcast',
    date: 'Nov 11, 2026',
    timestamp: '10:55:00',
    transcriptRef: 'TR-2026-11-11-019',
    audioDuration: '0:19',
    text: 'Port Authority has restricted empty commercial trailers from the upper deck until 14:00 due to sustained 45mph crosswinds on Harbor Gateway Overpass.',
    highlightWords: ['Port Authority', 'restricted', '45mph crosswinds', 'Harbor Gateway Overpass'],
    type: 'breaking',
  },
  {
    id: 'ev-5',
    speaker: 'Broadcast Engine OCR',
    speakerRole: 'Lower-Third Intake',
    channel: 'SDI-01 Main Broadcast',
    date: 'Nov 10, 2026',
    timestamp: '17:30:10',
    transcriptRef: 'OCR-2026-11-10-092',
    audioDuration: '0:10',
    text: 'ON-SCREEN SLATE: UNANIMOUS COMMITTEE ENDORSEMENT — TRANSIT REFORM ADVANCES TO FULL COUNCIL.',
    highlightWords: ['UNANIMOUS', 'TRANSIT REFORM', 'COUNCIL'],
    type: 'ocr',
  },
];

export const BroadcastMemoryView: React.FC<ModuleViewProps> = () => {
  const [searchQuery, setSearchQuery] = useState('transit modernization vote');
  const [submittedQuery, setSubmittedQuery] = useState('transit modernization vote');
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'QUOTE' | 'OCR' | 'BREAKING'>('ALL');
  const [speakerFilter, setSpeakerFilter] = useState('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState('ALL');
  const [playingSnippetId, setPlayingSnippetId] = useState<string | null>(null);

  const sampleInquiries = [
    'What was the final vote on the transit modernization act?',
    'What weather restrictions were issued for Harbor Gateway?',
    'Transit union statements on safety staffing ratios',
  ];

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setSubmittedQuery(q);
  };

  // Filter evidence grounded in the corpus
  const matchingEvidence = ARCHIVE_CORPUS.filter((snippet) => {
    // Quick filter type check
    if (quickFilter === 'QUOTE' && snippet.type !== 'quote') return false;
    if (quickFilter === 'OCR' && snippet.type !== 'ocr') return false;
    if (quickFilter === 'BREAKING' && snippet.type !== 'breaking') return false;

    // Speaker check
    if (speakerFilter !== 'ALL' && snippet.speaker !== speakerFilter) return false;

    // Query text match check
    if (!submittedQuery.trim()) return true;
    const q = submittedQuery.toLowerCase();
    const words = q.split(' ').filter((w) => w.length > 2);
    if (words.length === 0) return true;

    return words.some(
      (word) =>
        snippet.text.toLowerCase().includes(word) ||
        snippet.speaker.toLowerCase().includes(word) ||
        snippet.highlightWords.some((hw) => hw.toLowerCase().includes(word))
    );
  });

  const renderHighlightedText = (text: string, highlightWords: string[]) => {
    let result = text;
    highlightWords.forEach((hw) => {
      const regex = new RegExp(`(${hw})`, 'gi');
      result = result.replace(regex, '___HIGHLIGHT___$1___ENDHIGHLIGHT___');
    });

    const parts = result.split(/(___HIGHLIGHT___|___ENDHIGHLIGHT___)/);
    let isHighlight = false;

    return parts.map((part, i) => {
      if (part === '___HIGHLIGHT___') {
        isHighlight = true;
        return null;
      }
      if (part === '___ENDHIGHLIGHT___') {
        isHighlight = false;
        return null;
      }
      if (isHighlight) {
        return (
          <span key={i} className="text-[#00E5FF] font-semibold bg-[#00E5FF]/10 px-1 rounded">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto select-none">
      {/* A. SEARCH HEADER */}
      <div className="p-4 bg-[#131A26] border border-[#1E293B] rounded-xl space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#1E293B]">
          <div className="flex items-center gap-2">
            <DatabaseIcon size={18} className="text-[#00E5FF]" />
            <h1 className="text-base font-semibold text-[#F8FAFC] tracking-tight">
              Broadcast Memory & Evidence Archive
            </h1>
          </div>
          <Badge variant="cyan" size="sm">
            GROUNDED TRANSCRIPT RETRIEVAL
          </Badge>
        </div>

        {/* Natural Language Query Bar */}
        <div className="flex gap-2">
          <Input
            placeholder="Search verified broadcast speech, quotes, OCR graphics, and breaking moments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
            leftIcon={<SearchIcon size={16} />}
          />
          <Button
            variant="primary"
            size="md"
            onClick={() => handleSearch(searchQuery)}
            icon={<SparklesIcon size={14} />}
            className="px-5 font-semibold shrink-0"
          >
            Query Archive
          </Button>
        </div>

        {/* Filter Toolbar: Quick Pills + Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          {/* Quick Filter Pills */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#64748B] text-[11px] font-mono mr-1">EVIDENCE:</span>
            {(['ALL', 'QUOTE', 'OCR', 'BREAKING'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setQuickFilter(filter)}
                className={`px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors cursor-pointer ${
                  quickFilter === filter
                    ? 'bg-[#14B8A6] text-[#0B0F17] font-semibold'
                    : 'bg-[#172033] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {filter === 'ALL'
                  ? 'All Evidence'
                  : filter === 'QUOTE'
                    ? 'Spoken Quotes'
                    : filter === 'OCR'
                      ? 'On-Screen OCR'
                      : 'Breaking Alerts'}
              </button>
            ))}
          </div>

          {/* Granular Filter Selectors */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <FilterIcon size={12} className="text-[#64748B]" />
              <select
                value={speakerFilter}
                onChange={(e) => setSpeakerFilter(e.target.value)}
                className="bg-[#172033] text-[11px] text-[#F8FAFC] border border-[#1E293B] rounded px-2 py-1 outline-none cursor-pointer"
              >
                <option value="ALL">All Speakers</option>
                <option value="Marcus Vance">Marcus Vance (Reporter)</option>
                <option value="Sarah Lin">Sarah Lin (Anchor)</option>
                <option value="Elena Rostova">Elena Rostova (Reporter)</option>
                <option value="David Thorne">David Thorne (Reporter)</option>
              </select>
            </div>

            <select
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              className="bg-[#172033] text-[11px] text-[#F8FAFC] border border-[#1E293B] rounded px-2 py-1 outline-none cursor-pointer"
            >
              <option value="ALL">Full Corpus</option>
              <option value="24H">Past 24 Hours</option>
              <option value="7D">Past 7 Days</option>
            </select>
          </div>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#1E293B]/70">
          <span className="text-[11px] text-[#64748B]">Common Inquiries:</span>
          {sampleInquiries.map((inq, idx) => (
            <button
              key={idx}
              onClick={() => handleSearch(inq)}
              className="text-[11px] text-[#94A3B8] hover:text-[#00E5FF] bg-[#172033] hover:bg-[#1E293B] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
            >
              "{inq}"
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Column Archive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* B. TRANSCRIPT EVIDENCE RESULTS (~65% - 8 of 12 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <Card
            title="Transcript Evidence Matches"
            subtitle={`${matchingEvidence.length} grounded citations found`}
            badge={<Badge variant="approved" size="sm">GROUNDED PROOF</Badge>}
          >
            <div className="space-y-3">
              {matchingEvidence.length > 0 ? (
                matchingEvidence.map((snippet) => {
                  const isPlaying = playingSnippetId === snippet.id;

                  return (
                    <div
                      key={snippet.id}
                      className="p-3.5 rounded-xl bg-[#172033] border border-[#1E293B] space-y-2 hover:border-[#334155] transition-colors"
                    >
                      {/* Evidence Header */}
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#1E293B]">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#F8FAFC]">
                            {snippet.speaker}
                          </span>
                          <span className="text-xs text-[#94A3B8]">
                            ({snippet.speakerRole})
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#0B0F17] border border-[#1E293B] text-[#14B8A6]">
                            {snippet.channel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#64748B]">
                          <span>{snippet.date}</span>
                          <span>•</span>
                          <span className="text-[#F8FAFC]">{snippet.timestamp}</span>
                        </div>
                      </div>

                      {/* Evidence Body with Highlighted Text */}
                      <p className="text-sm text-[#F8FAFC] leading-relaxed">
                        "{renderHighlightedText(snippet.text, snippet.highlightWords)}"
                      </p>

                      {/* Grounded Citation Footer */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-[#1E293B] text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setPlayingSnippetId(isPlaying ? null : snippet.id)
                            }
                            className="flex items-center gap-1.5 text-xs text-[#00E5FF] hover:text-white px-2 py-1 rounded bg-[#0B0F17] border border-[#1E293B] cursor-pointer"
                          >
                            {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                            <span className="font-mono text-[11px]">{snippet.audioDuration} Clip</span>
                          </button>

                          <span className="text-[11px] font-mono text-[#64748B]">
                            Ref: {snippet.transcriptRef}
                          </span>
                        </div>

                        <span className="text-[11px] text-[#10B981] font-medium flex items-center gap-1">
                          ✓ Verified Source Segment
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Honest Grounded Empty State when no matches found */
                <div className="min-h-[260px] bg-[#0B0F17] border border-[#1E293B] rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <DatabaseIcon size={28} className="text-[#64748B]" />
                  <h4 className="text-sm font-semibold text-[#F8FAFC]">
                    No Transcript Evidence Located
                  </h4>
                  <p className="text-xs text-[#94A3B8] max-w-md leading-relaxed">
                    The station archive was searched across all indexed SDI and SRT broadcasts, but does not contain sufficient grounded evidence matching <strong className="text-[#F8FAFC]">"{submittedQuery}"</strong>.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSearch('transit')}
                    className="mt-2 text-[#00E5FF]"
                  >
                    Reset Query to "Transit"
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* C. RIGHT CONTEXT PANEL (~35% - 4 of 12 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Mention Frequency Sparkline Card */}
          <Card
            title="Mention Frequency"
            subtitle="Archive Coverage Density"
          >
            <div className="space-y-3">
              <div className="flex items-end justify-between gap-1.5 h-20 pt-2 px-2 bg-[#0B0F17] rounded-lg border border-[#1E293B]">
                {[
                  { day: 'Nov 09', count: 4, height: '35%' },
                  { day: 'Nov 10', count: 12, height: '65%' },
                  { day: 'Nov 11', count: 8, height: '50%' },
                  { day: 'Nov 12', count: 19, height: '95%' },
                  { day: 'Nov 13', count: 6, height: '40%' },
                ].map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      style={{ height: item.height }}
                      className={`w-full rounded-t transition-all ${
                        idx === 3 ? 'bg-[#00E5FF]' : 'bg-[#14B8A6]/40'
                      }`}
                      title={`${item.day}: ${item.count} broadcast mentions`}
                    />
                    <span className="text-[9px] font-mono text-[#64748B]">{item.day}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-[#94A3B8]">
                <span>Peak Airtime: <strong>Nov 12 (19 hits)</strong></span>
                <span className="text-[#00E5FF] font-mono">49 Total Citations</span>
              </div>
            </div>
          </Card>

          {/* Top Speakers Associated */}
          <Card title="Top Key Speakers" subtitle="On-Air Frequency">
            <div className="space-y-2 text-xs">
              {[
                { name: 'Marcus Vance', count: 18, role: 'Correspondent' },
                { name: 'Sarah Lin', count: 14, role: 'Anchor' },
                { name: 'Elena Rostova', count: 9, role: 'Transit Reporter' },
                { name: 'David Thorne', count: 8, role: 'Weather Desk' },
              ].map((spk, idx) => (
                <div
                  key={idx}
                  onClick={() => setSpeakerFilter(spk.name)}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#172033] border border-[#1E293B] hover:border-[#334155] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <UserIcon size={13} className="text-[#14B8A6]" />
                    <span className="font-semibold text-[#F8FAFC]">{spk.name}</span>
                    <span className="text-[#64748B] text-[10px]">({spk.role})</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#00E5FF] font-medium">
                    {spk.count} clips
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Related Entities Discovered */}
          <Card title="Correlated Entities" subtitle="Knowledge Graph Links">
            <div className="flex flex-wrap gap-1.5">
              {[
                'City Hall',
                '$4.2 Billion',
                'Metropolitan Transit Modernization Act',
                'Harbor Gateway',
                'Port Authority',
                'Union Depot 4',
                'Subway Signaling',
              ].map((ent, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSearch(ent)}
                  className="text-xs px-2.5 py-1 rounded-md bg-[#172033] hover:bg-[#1E293B] border border-[#1E293B] text-[#94A3B8] hover:text-[#00E5FF] transition-colors cursor-pointer"
                >
                  {ent}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
