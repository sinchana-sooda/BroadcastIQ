/**
 * BroadcastIQ - Comprehensive Indian Broadcast Newsroom Demo Feeds
 * Authentic, production-quality Indian newsroom broadcast datasets.
 */

export interface DemoEntity {
  text: string;
  type: 'ORG' | 'LOC' | 'PERSON' | 'MONEY' | 'TECH' | 'POLICY' | 'TIME' | 'STAT';
}

export interface DemoSegment {
  id: string;
  speaker: string;
  speakerRole: 'anchor' | 'reporter' | 'guest';
  startSeconds: number;
  endSeconds: number;
  timestamp: string;
  text: string;
  keywords: string[];
  entities: DemoEntity[];
}

export interface DemoRundownChapter {
  id: string;
  label: string;
  timeRange: string;
  startSeconds: number;
  endSeconds: number;
  type: 'intro' | 'active-debate' | 'live-hit' | 'briefing' | 'wrap';
}

export interface DemoTimedEvent {
  id: string;
  timeSeconds: number;
  type: 'breaking' | 'entity' | 'topic' | 'stat' | 'dispatch' | 'summary';
  title: string;
  description: string;
  source: string;
  priority?: 'critical' | 'warning' | 'normal';
  sentiment?: 'Neutral' | 'Urgent' | 'Positive' | 'Critical';
}

export interface DemoFeedPreset {
  id: string;
  name: string;
  shortName: string;
  channel: string;
  duration: number; // total duration in seconds
  description: string;
  rundownChapters: DemoRundownChapter[];
  segments: DemoSegment[];
  timedEvents: DemoTimedEvent[];
}

export const DEMO_FEEDS: Record<string, DemoFeedPreset> = {
  transit: {
    id: 'transit',
    name: 'Karnataka Cabinet Clears ₹15,611 Cr Namma Metro Phase 3 (ORR Corridor)',
    shortName: 'Namma Metro Phase 3',
    channel: 'DD-SDI-01: Karnataka Desk (1080i50)',
    duration: 175,
    description:
      'Unanimous state cabinet clearance for 44.65 km Outer Ring Road metro from Hebbal to JP Nagar via Silk Board; joint tech taskforce formed with ORRCA.',
    rundownChapters: [
      {
        id: 'ch-1',
        label: 'Studio Intro & Vidhana Soudha Link',
        timeRange: '20:10:00 - 20:10:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'ch-2',
        label: 'Cabinet Clearance & ₹15,611 Cr Package Breakdown',
        timeRange: '20:10:30 - 20:11:15',
        startSeconds: 30,
        endSeconds: 75,
        type: 'active-debate',
      },
      {
        id: 'ch-3',
        label: 'Rohan Sengupta Live Hit (Vidhana Soudha)',
        timeRange: '20:11:15 - 20:11:55',
        startSeconds: 75,
        endSeconds: 125,
        type: 'live-hit',
      },
      {
        id: 'ch-4',
        label: 'ORRCA Tech Industry Statement',
        timeRange: '20:11:55 - 20:12:35',
        startSeconds: 125,
        endSeconds: 155,
        type: 'briefing',
      },
      {
        id: 'ch-5',
        label: 'Dy CM Press Briefing Preview & Wrap',
        timeRange: '20:12:35 - 20:12:55',
        startSeconds: 155,
        endSeconds: 175,
        type: 'wrap',
      },
    ],
    segments: [
      {
        id: 'tr-seg-1',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 0,
        endSeconds: 22,
        timestamp: '20:10:00',
        text: 'Namaskara, good evening. We begin with major infrastructure developments from Bengaluru. The Karnataka State Cabinet has formally cleared the ₹15,611 Crore Phase 3 Metro project connecting Hebbal to JP Nagar along the Outer Ring Road.',
        keywords: ['breaking infrastructure', 'Karnataka State Cabinet', '₹15,611 Crore', 'Namma Metro Phase 3', 'Outer Ring Road'],
        entities: [
          { text: 'Karnataka Cabinet', type: 'ORG' },
          { text: '₹15,611 Crore', type: 'MONEY' },
          { text: 'Hebbal', type: 'LOC' },
          { text: 'JP Nagar', type: 'LOC' },
          { text: 'Outer Ring Road', type: 'LOC' },
        ],
      },
      {
        id: 'tr-seg-2',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 23,
        endSeconds: 45,
        timestamp: '20:10:23',
        text: 'Chief Minister Siddaramaiah chaired the cabinet session at Vidhana Soudha. Let us cross directly to our chief state correspondent Rohan Sengupta reporting live from the cabinet press room.',
        keywords: ['Chief Minister Siddaramaiah', 'Vidhana Soudha', 'Rohan Sengupta'],
        entities: [
          { text: 'Siddaramaiah', type: 'PERSON' },
          { text: 'Vidhana Soudha', type: 'LOC' },
          { text: 'Rohan Sengupta', type: 'PERSON' },
        ],
      },
      {
        id: 'tr-seg-3',
        speaker: 'Rohan Sengupta',
        speakerRole: 'reporter',
        startSeconds: 46,
        endSeconds: 85,
        timestamp: '20:10:46',
        text: 'Priya, the cabinet has given unanimous clearance to the revised DPR. The 44.65-kilometre corridor will feature 31 elevated stations, directly connecting tech corridors from Silk Board to Hebbal, aiming to cut ORR peak transit times by 45%.',
        keywords: ['unanimous clearance', '44.65-kilometre corridor', '31 elevated stations', 'Silk Board', 'Hebbal', '45%'],
        entities: [
          { text: 'BMRCL', type: 'ORG' },
          { text: 'Silk Board', type: 'LOC' },
          { text: 'Hebbal', type: 'LOC' },
          { text: '31 Stations', type: 'STAT' },
          { text: '45% Travel Cut', type: 'STAT' },
        ],
      },
      {
        id: 'tr-seg-4',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 86,
        endSeconds: 108,
        timestamp: '20:11:26',
        text: 'Rohan, what is the reaction from industry leaders along the tech corridor, particularly regarding road-widening near Marathahalli and the Bellandur flyover junction?',
        keywords: ['tech corridor', 'Marathahalli', 'Bellandur flyover junction', 'industry leaders'],
        entities: [
          { text: 'Marathahalli', type: 'LOC' },
          { text: 'Bellandur', type: 'LOC' },
          { text: 'ORRCA', type: 'ORG' },
        ],
      },
      {
        id: 'tr-seg-5',
        speaker: 'Rohan Sengupta',
        speakerRole: 'reporter',
        startSeconds: 109,
        endSeconds: 142,
        timestamp: '20:11:49',
        text: 'ORRCA representatives and BMRCL officials have established a dedicated coordination desk. BMRCL confirms zero residential displacement along Phase 3A, with indigenous automated signaling deployed under the Make in India initiative.',
        keywords: ['ORRCA representatives', 'BMRCL officials', 'zero residential displacement', 'Make in India'],
        entities: [
          { text: 'BMRCL', type: 'ORG' },
          { text: 'Make in India', type: 'POLICY' },
          { text: 'Phase 3A', type: 'TECH' },
        ],
      },
      {
        id: 'tr-seg-6',
        speaker: 'Anand Kulkarni',
        speakerRole: 'guest',
        startSeconds: 143,
        endSeconds: 165,
        timestamp: '20:12:23',
        text: 'Over 6.5 lakh professionals commute along this stretch daily. An integrated mass transit line with feeder bus bays at Kadubeesanahalli is an absolute game-changer for Bengaluru economic momentum.',
        keywords: ['6.5 lakh professionals', 'Kadubeesanahalli', 'mass transit line', 'game-changer'],
        entities: [
          { text: 'Anand Kulkarni', type: 'PERSON' },
          { text: '6.5 Lakh Commuters', type: 'STAT' },
          { text: 'Kadubeesanahalli', type: 'LOC' },
        ],
      },
      {
        id: 'tr-seg-7',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 166,
        endSeconds: 175,
        timestamp: '20:12:46',
        text: 'That was Anand Kulkarni. Deputy CM D.K. Shivakumar is scheduled to address a press briefing at 9:30 PM. We will carry that address live on DD Karnataka.',
        keywords: ['Deputy CM D.K. Shivakumar', '9:30 PM', 'DD Karnataka'],
        entities: [
          { text: 'D.K. Shivakumar', type: 'PERSON' },
          { text: 'DD Karnataka', type: 'ORG' },
          { text: '9:30 PM', type: 'TIME' },
        ],
      },
    ],
    timedEvents: [
      {
        id: 'ev-tr-1',
        timeSeconds: 5,
        type: 'topic',
        title: 'Cabinet Clearance: Namma Metro Phase 3',
        description: 'Karnataka State Cabinet formally reviews revised ₹15,611 Cr DPR at Vidhana Soudha.',
        source: 'Vidhana Soudha Desk',
        priority: 'normal',
        sentiment: 'Neutral',
      },
      {
        id: 'ev-tr-2',
        timeSeconds: 47,
        type: 'breaking',
        title: 'BREAKING: ₹15,611 CR ORR METRO APPROVED',
        description: 'Unanimous cabinet approval confirmed. 44.65 km line connecting Hebbal to JP Nagar via Silk Board.',
        source: 'Rohan Sengupta (State Bureau)',
        priority: 'critical',
        sentiment: 'Urgent',
      },
      {
        id: 'ev-tr-3',
        timeSeconds: 62,
        type: 'entity',
        title: 'Figure Extracted: ₹15,611 Crore (MONEY)',
        description: 'State equity: ₹9,200 Cr, Central share: ₹3,400 Cr, External multilateral loan: ₹3,011 Cr.',
        source: 'Whisper Diarization Engine',
        priority: 'normal',
        sentiment: 'Positive',
      },
      {
        id: 'ev-tr-4',
        timeSeconds: 115,
        type: 'topic',
        title: 'Tech Corridor: ORRCA Industry Coordination',
        description: 'BMRCL confirms zero residential displacement; feeder electric bus bays at Kadubeesanahalli.',
        source: 'BMRCL Media Desk',
        priority: 'warning',
        sentiment: 'Positive',
      },
      {
        id: 'ev-tr-5',
        timeSeconds: 148,
        type: 'stat',
        title: 'Soundbite Logged: ORRCA President Anand Kulkarni',
        description: '"6.5 lakh tech commuters directly benefit from integrated Outer Ring Road mass transit."',
        source: 'Voice Diarization',
        priority: 'normal',
        sentiment: 'Positive',
      },
    ],
  },

  parliament: {
    id: 'parliament',
    name: 'Parliament Passes Digital Infrastructure Bill; RBI Holds Repo Rate at 6.5%',
    shortName: 'Sansad & RBI Policy',
    channel: 'DD-SDI-02: Sansad & Economy Feed (1080i50)',
    duration: 155,
    description:
      'Lok Sabha clears National Digital Infrastructure Regulatory Framework; RBI Monetary Policy Committee keeps benchmark repo rate unchanged at 6.5%.',
    rundownChapters: [
      {
        id: 'pl-1',
        label: 'Sansad Desk Bulletin Lead',
        timeRange: '18:00:00 - 18:00:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'pl-2',
        label: 'Digital Data Bill Passage & Debate',
        timeRange: '18:00:30 - 18:01:10',
        startSeconds: 30,
        endSeconds: 70,
        type: 'active-debate',
      },
      {
        id: 'pl-3',
        label: 'RBI Governor Monetary Policy Address',
        timeRange: '18:01:10 - 18:01:50',
        startSeconds: 70,
        endSeconds: 110,
        type: 'live-hit',
      },
      {
        id: 'pl-4',
        label: 'Market Reaction & Rupee Overview',
        timeRange: '18:01:50 - 18:02:35',
        startSeconds: 110,
        endSeconds: 155,
        type: 'wrap',
      },
    ],
    segments: [
      {
        id: 'pl-seg-1',
        speaker: 'Vikram Malhotra',
        speakerRole: 'anchor',
        startSeconds: 0,
        endSeconds: 26,
        timestamp: '18:00:00',
        text: 'Good evening from the National News Desk in New Delhi. The Lok Sabha has just voted to pass the Digital Infrastructure and Data Security Framework Bill by voice vote after a four-hour debate.',
        keywords: ['National News Desk', 'Lok Sabha', 'Digital Infrastructure Bill', 'voice vote'],
        entities: [
          { text: 'Lok Sabha', type: 'ORG' },
          { text: 'New Delhi', type: 'LOC' },
          { text: 'Data Security Bill', type: 'POLICY' },
        ],
      },
      {
        id: 'pl-seg-2',
        speaker: 'Deepak Narayanan',
        speakerRole: 'reporter',
        startSeconds: 27,
        endSeconds: 68,
        timestamp: '18:00:27',
        text: 'Vikram, from Mumbai, the Reserve Bank of India Monetary Policy Committee has decided unanimously to keep the policy repo rate unchanged at 6.50%. Governor Shaktikanta Das highlighted strong domestic GDP growth pegged at 7.2%.',
        keywords: ['Mumbai', 'Reserve Bank of India', 'repo rate 6.50%', 'Shaktikanta Das', 'GDP growth 7.2%'],
        entities: [
          { text: 'RBI', type: 'ORG' },
          { text: 'Shaktikanta Das', type: 'PERSON' },
          { text: '6.50% Repo Rate', type: 'STAT' },
          { text: '7.2% GDP', type: 'STAT' },
        ],
      },
      {
        id: 'pl-seg-3',
        speaker: 'Shaktikanta Das',
        speakerRole: 'guest',
        startSeconds: 69,
        endSeconds: 112,
        timestamp: '18:01:09',
        text: 'The Indian financial sector remains resilient with strong capital buffers. Inflation is moderating into our targeted four percent band, supported by robust agricultural harvest projections.',
        keywords: ['financial sector', 'capital buffers', 'inflation moderating', 'four percent band'],
        entities: [
          { text: 'RBI Governor', type: 'PERSON' },
          { text: '4.0% Target Band', type: 'POLICY' },
        ],
      },
      {
        id: 'pl-seg-4',
        speaker: 'Vikram Malhotra',
        speakerRole: 'anchor',
        startSeconds: 113,
        endSeconds: 155,
        timestamp: '18:01:53',
        text: 'Benchmark equity indices responded positively, with the Sensex closing up 482 points at 82,140, while the Indian Rupee gained four paise to trade at 83.82 against the US Dollar.',
        keywords: ['Sensex', '82,140', 'Indian Rupee', '83.82'],
        entities: [
          { text: 'BSE Sensex', type: 'ORG' },
          { text: '+482 Points', type: 'STAT' },
          { text: '₹83.82 / USD', type: 'MONEY' },
        ],
      },
    ],
    timedEvents: [
      {
        id: 'ev-pl-1',
        timeSeconds: 5,
        type: 'breaking',
        title: 'PARLIAMENT PASSES DATA FRAMEWORK BILL',
        description: 'Lok Sabha clears key regulatory architecture for national data centers.',
        source: 'Parliament House Ingest',
        priority: 'critical',
        sentiment: 'Positive',
      },
      {
        id: 'ev-pl-2',
        timeSeconds: 32,
        type: 'stat',
        title: 'RBI Monetary Policy: Repo Rate 6.50%',
        description: 'MPC holds benchmark lending rates; FY26 GDP growth projection affirmed at 7.2%.',
        source: 'RBI Mint Street Feed',
        priority: 'normal',
        sentiment: 'Positive',
      },
      {
        id: 'ev-pl-3',
        timeSeconds: 118,
        type: 'topic',
        title: 'Market Close: Sensex +482 PTS',
        description: 'Domestic equity indices rally following rate pause and tech legislative clarity.',
        source: 'Dalal Street Ticker',
        priority: 'normal',
        sentiment: 'Positive',
      },
    ],
  },

  weather: {
    id: 'weather',
    name: 'IMD Issues Yellow Alert for Bengaluru Urban: Heavy Rain in Bellandur & Whitefield',
    shortName: 'Bengaluru Weather Alert',
    channel: 'DD-SRT-03: State Disaster Management Ingest',
    duration: 145,
    description:
      'India Meteorological Department warns of 85mm convective rainfall in Bengaluru Urban; BBMP deploys pump tenders at Ecospace and Silk Board underpasses.',
    rundownChapters: [
      {
        id: 'we-1',
        label: 'Emergency Weather Bulletin',
        timeRange: '19:15:00 - 19:15:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'we-2',
        label: 'Doppler Radar Ingest & Rainfall Data',
        timeRange: '19:15:30 - 19:16:15',
        startSeconds: 30,
        endSeconds: 75,
        type: 'active-debate',
      },
      {
        id: 'we-3',
        label: 'Field Dispatch: Bellandur & Ecospace',
        timeRange: '19:16:15 - 19:16:55',
        startSeconds: 75,
        endSeconds: 115,
        type: 'live-hit',
      },
      {
        id: 'we-4',
        label: 'BBMP Control Room Advisory',
        timeRange: '19:16:55 - 19:17:25',
        startSeconds: 115,
        endSeconds: 145,
        type: 'briefing',
      },
    ],
    segments: [
      {
        id: 'we-seg-1',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 0,
        endSeconds: 24,
        timestamp: '19:15:00',
        text: 'We interrupt with an urgent civic bulletin for Bengaluru residents. The India Meteorological Department has issued a Yellow Alert for Bengaluru Urban and Rural districts for the next six hours.',
        keywords: ['civic bulletin', 'India Meteorological Department', 'Yellow Alert', 'Bengaluru Urban'],
        entities: [
          { text: 'IMD', type: 'ORG' },
          { text: 'Bengaluru Urban', type: 'LOC' },
          { text: 'Yellow Alert', type: 'POLICY' },
        ],
      },
      {
        id: 'we-seg-2',
        speaker: 'Dr. Ramesh Kumar',
        speakerRole: 'guest',
        startSeconds: 25,
        endSeconds: 68,
        timestamp: '19:15:25',
        text: 'Doppler radar imagery over Bengaluru indicates active convective clouds moving eastward across Kengeri and Mahadevapura. We expect localized downpours exceeding 75 millimeters between 7:30 PM and 10:00 PM.',
        keywords: ['Doppler radar', 'convective clouds', 'Mahadevapura', '75 millimeters'],
        entities: [
          { text: 'IMD Bengaluru', type: 'ORG' },
          { text: 'Mahadevapura', type: 'LOC' },
          { text: '75 mm Rain', type: 'STAT' },
        ],
      },
      {
        id: 'we-seg-3',
        speaker: 'Ananya Deshmukh',
        speakerRole: 'reporter',
        startSeconds: 69,
        endSeconds: 110,
        timestamp: '19:16:09',
        text: 'Priya, I am reporting live from Bellandur Junction. BBMP storm water drain teams are operating high-capacity dewatering pumps near the Ecospace tech park service lane. Bengaluru Traffic Police have diverted light vehicles toward Sarjapur Road.',
        keywords: ['Bellandur Junction', 'BBMP storm water drain', 'Ecospace tech park', 'Traffic Police', 'Sarjapur Road'],
        entities: [
          { text: 'Bellandur Junction', type: 'LOC' },
          { text: 'BBMP', type: 'ORG' },
          { text: 'Ecospace', type: 'LOC' },
          { text: 'Sarjapur Road', type: 'LOC' },
        ],
      },
      {
        id: 'we-seg-4',
        speaker: 'Priya Swaminathan',
        speakerRole: 'anchor',
        startSeconds: 111,
        endSeconds: 145,
        timestamp: '19:16:51',
        text: 'BBMP 24x7 control room helpline numbers are active at 1533. Motorists are advised to avoid waterlogged low-lying rail underpasses at Windsor Square and Cantonment until water levels recede.',
        keywords: ['BBMP helpline 1533', 'Windsor Square', 'Cantonment'],
        entities: [
          { text: 'BBMP Helpline 1533', type: 'POLICY' },
          { text: 'Windsor Square', type: 'LOC' },
          { text: 'Cantonment', type: 'LOC' },
        ],
      },
    ],
    timedEvents: [
      {
        id: 'ev-we-1',
        timeSeconds: 3,
        type: 'breaking',
        title: 'IMD YELLOW ALERT: BENGALURU URBAN',
        description: 'Meteorological Centre issues thunder and lightning advisory for Mahadevapura & Bommanahalli.',
        source: 'IMD State Bureau',
        priority: 'critical',
        sentiment: 'Urgent',
      },
      {
        id: 'ev-we-2',
        timeSeconds: 40,
        type: 'stat',
        title: 'Radar Ingest: 75mm Rain Projected',
        description: 'Convective cell moving across south-eastern tech corridor.',
        source: 'Doppler Radar Ingest',
        priority: 'warning',
        sentiment: 'Critical',
      },
      {
        id: 'ev-we-3',
        timeSeconds: 85,
        type: 'dispatch',
        title: 'Field Ingest: BBMP Pump Ops at Ecospace',
        description: 'Reporter Ananya Deshmukh confirms traffic diversions along Sarjapur Road.',
        source: 'Field Link Ananya Deshmukh',
        priority: 'normal',
        sentiment: 'Neutral',
      },
    ],
  },
};
