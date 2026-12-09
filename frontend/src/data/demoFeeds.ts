/**
 * BroadcastIQ - Indian Broadcast Newsroom Demo Feeds & Cross-Module Context Corpus
 * Explicitly marked as scripted demonstration data for prototype evaluation.
 */

import type { BroadcastAsrLanguage } from '../i18n/types.ts';

export interface DemoEntity {
  text: string;
  type: 'ORG' | 'LOC' | 'PERSON' | 'MONEY' | 'TECH' | 'POLICY' | 'TIME' | 'STAT';
}

export interface DemoSegment {
  id: string;
  speaker: string;
  speakerRole: 'anchor' | 'reporter' | 'guest';
  originalLanguage: BroadcastAsrLanguage;
  startSeconds: number;
  endSeconds: number;
  timestamp: string;
  text: string;
  /** Scripted/demo reference translation. Never used for uploaded media. */
  englishTranslation?: string;
  /** Actual engine-produced translation for viewer-selected language. */
  viewerTranslation?: string;
  viewerTranslationLanguage?: BroadcastAsrLanguage;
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
  storyId: string;
  primaryLanguage: BroadcastAsrLanguage;
  name: string;
  shortName: string;
  channel: string;
  duration: number; // seconds
  description: string;
  rundownChapters: DemoRundownChapter[];
  segments: DemoSegment[];
  timedEvents: DemoTimedEvent[];
}

export const DEMO_FEEDS: Record<string, DemoFeedPreset> = {
  transit: {
    id: 'transit',
    storyId: 'story-transit',
    primaryLanguage: 'en-IN',
    name: 'Karnataka Cabinet Clears ₹15,611 Cr Namma Metro Phase 3 (ORR Corridor)',
    shortName: 'Namma Metro Phase 3',
    channel: 'DD-SDI-01: Karnataka Desk (1080i50)',
    duration: 175,
    description:
      'Unanimous state cabinet clearance for 44.65 km Outer Ring Road metro from Hebbal to JP Nagar via Silk Board; includes Kannada briefing excerpt from Vidhana Soudha.',
    rundownChapters: [
      {
        id: 'ch-1',
        label: 'Studio Lead & Vidhana Soudha Link',
        timeRange: '20:10:00 - 20:10:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'ch-2',
        label: 'Cabinet Clearance & ₹15,611 Cr DPR',
        timeRange: '20:10:30 - 20:11:15',
        startSeconds: 30,
        endSeconds: 75,
        type: 'active-debate',
      },
      {
        id: 'ch-3',
        label: 'Rohan Sengupta Live Hit (Kannada/EN)',
        timeRange: '20:11:15 - 20:11:55',
        startSeconds: 75,
        endSeconds: 125,
        type: 'live-hit',
      },
      {
        id: 'ch-4',
        label: 'ORRCA Tech Corridor Reaction',
        timeRange: '20:11:55 - 20:12:35',
        startSeconds: 125,
        endSeconds: 155,
        type: 'briefing',
      },
      {
        id: 'ch-5',
        label: 'Dy CM Briefing Notice & Wrap',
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
        originalLanguage: 'en-IN',
        startSeconds: 0,
        endSeconds: 22,
        timestamp: '20:10:00',
        text: 'Good evening. We begin with major infrastructure developments from Bengaluru. The Karnataka State Cabinet has formally cleared the ₹15,611 Crore Phase 3 Namma Metro corridor connecting Hebbal to JP Nagar along the Outer Ring Road.',
        keywords: ['Karnataka Cabinet', '₹15,611 Crore', 'Namma Metro Phase 3', 'Outer Ring Road'],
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
        originalLanguage: 'en-IN',
        startSeconds: 23,
        endSeconds: 45,
        timestamp: '20:10:23',
        text: 'Chief Minister Siddaramaiah chaired the cabinet session at Vidhana Soudha. Let us cross directly to our state bureau chief Rohan Sengupta reporting live from the cabinet press room.',
        keywords: ['Siddaramaiah', 'Vidhana Soudha', 'Rohan Sengupta'],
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
        originalLanguage: 'en-IN',
        startSeconds: 46,
        endSeconds: 85,
        timestamp: '20:10:46',
        text: 'Priya, the cabinet gave unanimous clearance to the revised DPR. The 44.65-kilometre corridor features 31 elevated stations connecting Silk Board to Hebbal, projected to cut ORR peak transit times by 45 percent.',
        keywords: ['unanimous clearance', '44.65-kilometre', '31 elevated stations', 'Silk Board', 'Hebbal'],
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
        speaker: 'BMRCL Spokesperson',
        speakerRole: 'guest',
        originalLanguage: 'kn-IN',
        startSeconds: 86,
        endSeconds: 112,
        timestamp: '20:11:26',
        text: 'ನಮ್ಮ ಮೆಟ್ರೋ ಮೂರನೇ ಹಂತದ ಯೋಜನೆಗೆ ಸಂಪುಟ ಒಪ್ಪಿಗೆ ನೀಡಿದ್ದು, ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ ಖಾಸಗಿ ಮನೆಗಳ ಸ್ವಾಧೀನ ಇರುವುದಿಲ್ಲ.',
        englishTranslation:
          'The cabinet has approved Namma Metro Phase 3, and there will be zero private residential acquisition along the Outer Ring Road.',
        keywords: ['ನಮ್ಮ ಮೆಟ್ರೋ', 'ಮೂರನೇ ಹಂತ', 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ', 'zero displacement'],
        entities: [
          { text: 'BMRCL', type: 'ORG' },
          { text: 'Outer Ring Road', type: 'LOC' },
          { text: 'Phase 3A', type: 'TECH' },
        ],
      },
      {
        id: 'tr-seg-5',
        speaker: 'Rohan Sengupta',
        speakerRole: 'reporter',
        originalLanguage: 'en-IN',
        startSeconds: 113,
        endSeconds: 142,
        timestamp: '20:11:53',
        text: 'ORRCA representatives and BMRCL officials have established a dedicated coordination desk. Indigenous automated CBTC signaling will be deployed under Make in India.',
        keywords: ['ORRCA', 'BMRCL', 'CBTC signaling', 'Make in India'],
        entities: [
          { text: 'ORRCA', type: 'ORG' },
          { text: 'BMRCL', type: 'ORG' },
          { text: 'Make in India', type: 'POLICY' },
          { text: 'CBTC Signaling', type: 'TECH' },
        ],
      },
      {
        id: 'tr-seg-6',
        speaker: 'Anand Kulkarni',
        speakerRole: 'guest',
        originalLanguage: 'en-IN',
        startSeconds: 143,
        endSeconds: 164,
        timestamp: '20:12:23',
        text: 'Over 6.5 lakh professionals commute along this stretch daily. An integrated mass transit line with feeder bus bays at Kadubeesanahalli is a decisive boost for Bengaluru.',
        keywords: ['6.5 lakh professionals', 'Kadubeesanahalli', 'mass transit'],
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
        originalLanguage: 'en-IN',
        startSeconds: 165,
        endSeconds: 175,
        timestamp: '20:12:45',
        text: 'Deputy CM D.K. Shivakumar is scheduled to address a press briefing at 9:30 PM IST from Vidhana Soudha. We will carry that address live.',
        keywords: ['D.K. Shivakumar', '9:30 PM IST', 'Vidhana Soudha'],
        entities: [
          { text: 'D.K. Shivakumar', type: 'PERSON' },
          { text: 'Vidhana Soudha', type: 'LOC' },
          { text: '9:30 PM IST', type: 'TIME' },
        ],
      },
    ],
    timedEvents: [
      {
        id: 'ev-tr-1',
        timeSeconds: 4,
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
        timeSeconds: 88,
        type: 'entity',
        title: 'Multilingual Statement (Kannada kn-IN): Zero Residential Acquisition',
        description: 'BMRCL spokesperson confirms in Kannada that Phase 3A avoids residential demolition on ORR.',
        source: 'Regional Speech Stream (kn-IN)',
        priority: 'warning',
        sentiment: 'Positive',
      },
      {
        id: 'ev-tr-4',
        timeSeconds: 118,
        type: 'topic',
        title: 'Tech Corridor: ORRCA & BMRCL Coordination Cell',
        description: 'Indigenous CBTC signaling & feeder electric bus bays planned at Kadubeesanahalli.',
        source: 'BMRCL Media Desk',
        priority: 'normal',
        sentiment: 'Positive',
      },
      {
        id: 'ev-tr-5',
        timeSeconds: 148,
        type: 'stat',
        title: 'Key Figure: 6.5 Lakh Daily ORR Commuters',
        description: 'ORRCA President Anand Kulkarni cites 45% expected congestion reduction.',
        source: 'BroadcastIQ Speech Parser',
        priority: 'normal',
        sentiment: 'Positive',
      },
    ],
  },

  parliament: {
    id: 'parliament',
    storyId: 'story-parliament',
    primaryLanguage: 'hi-IN',
    name: 'संसद व आरबीआई नीति: डेटा सुरक्षा विधेयक पारित, रेपो रेट 6.50% पर स्थिर',
    shortName: 'Sansad & RBI Policy (HI/EN)',
    channel: 'DD-SDI-02: Sansad & Economy Feed (1080i50)',
    duration: 155,
    description:
      'Hindi & English bilingual bulletin: Lok Sabha passes Digital Data Framework Bill; RBI Monetary Policy Committee retains repo rate at 6.50%.',
    rundownChapters: [
      {
        id: 'pl-1',
        label: 'संसद बुलेटिन (Sansad Lead)',
        timeRange: '18:00:00 - 18:00:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'pl-2',
        label: 'डिजिटल डेटा विधेयक पारित',
        timeRange: '18:00:30 - 18:01:10',
        startSeconds: 30,
        endSeconds: 70,
        type: 'active-debate',
      },
      {
        id: 'pl-3',
        label: 'RBI गवर्नर नीति वक्तव्य',
        timeRange: '18:01:10 - 18:01:50',
        startSeconds: 70,
        endSeconds: 110,
        type: 'live-hit',
      },
      {
        id: 'pl-4',
        label: 'Sensex व रुपया बाजार रिपोर्ट',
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
        originalLanguage: 'hi-IN',
        startSeconds: 0,
        endSeconds: 28,
        timestamp: '18:00:00',
        text: 'नमस्कार, नई दिल्ली के राष्ट्रीय समाचार कक्ष से आपका स्वागत है। लोकसभा ने चार घंटे की चर्चा के बाद राष्ट्रीय डिजिटल अवसंरचना एवं डेटा सुरक्षा विधेयक को ध्वनि मत से पारित कर दिया है।',
        englishTranslation:
          'Good evening from the National News Desk in New Delhi. The Lok Sabha has passed the National Digital Infrastructure and Data Security Bill by voice vote after a four-hour debate.',
        keywords: ['लोकसभा', 'डेटा सुरक्षा विधेयक', 'ध्वनि मत', 'Lok Sabha'],
        entities: [
          { text: 'लोकसभा (Lok Sabha)', type: 'ORG' },
          { text: 'नई दिल्ली (New Delhi)', type: 'LOC' },
          { text: 'Data Security Bill', type: 'POLICY' },
        ],
      },
      {
        id: 'pl-seg-2',
        speaker: 'Deepak Narayanan',
        speakerRole: 'reporter',
        originalLanguage: 'hi-IN',
        startSeconds: 29,
        endSeconds: 70,
        timestamp: '18:00:29',
        text: 'विक्रम, मुंबई स्थित भारतीय रिज़र्व बैंक की मौद्रिक नीति समिति ने सर्वसम्मति से रेपो दर को 6.50 प्रतिशत पर अपरिवर्तित रखने का निर्णय लिया है। जीडीपी विकास दर अनुमान 7.2 प्रतिशत रखा गया है।',
        englishTranslation:
          'Vikram, from Mumbai, the Reserve Bank of India Monetary Policy Committee has unanimously decided to keep the repo rate unchanged at 6.50 percent. GDP growth projection stands at 7.2 percent.',
        keywords: ['RBI', 'रेपो दर 6.50%', 'जीडीपी 7.2%', 'Mumbai'],
        entities: [
          { text: 'RBI', type: 'ORG' },
          { text: '6.50% Repo Rate', type: 'STAT' },
          { text: '7.2% GDP Growth', type: 'STAT' },
          { text: 'Mumbai', type: 'LOC' },
        ],
      },
      {
        id: 'pl-seg-3',
        speaker: 'Shaktikanta Das',
        speakerRole: 'guest',
        originalLanguage: 'en-IN',
        startSeconds: 71,
        endSeconds: 112,
        timestamp: '18:01:11',
        text: 'The Indian financial sector remains resilient with strong capital buffers. Headline inflation is moderating steadily toward our four percent target band.',
        keywords: ['financial sector', 'capital buffers', 'four percent target'],
        entities: [
          { text: 'Shaktikanta Das', type: 'PERSON' },
          { text: '4.0% CPI Target', type: 'POLICY' },
        ],
      },
      {
        id: 'pl-seg-4',
        speaker: 'Vikram Malhotra',
        speakerRole: 'anchor',
        originalLanguage: 'hi-IN',
        startSeconds: 113,
        endSeconds: 155,
        timestamp: '18:01:53',
        text: 'बाज़ार ने नीतिगत स्थिरता का स्वागत किया; बीएसई सेंसेक्स 482 अंक चढ़कर 82,140 पर बंद हुआ, जबकि रुपया 83.82 प्रति डॉलर पर मज़बूत रहा।',
        englishTranslation:
          'Markets welcomed policy stability; the BSE Sensex climbed 482 points to close at 82,140, while the Indian Rupee strengthened to 83.82 against the US Dollar.',
        keywords: ['सेंसेक्स 82,140', '482 अंक', 'रुपया 83.82', 'Sensex'],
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
        timeSeconds: 4,
        type: 'breaking',
        title: 'BREAKING: LOK SABHA PASSES DATA SECURITY BILL',
        description: 'Voice vote clearance confirmed from Parliament House press gallery (hi-IN stream).',
        source: 'Sansad Bureau (hi-IN)',
        priority: 'critical',
        sentiment: 'Positive',
      },
      {
        id: 'ev-pl-2',
        timeSeconds: 32,
        type: 'stat',
        title: 'RBI MPC: Repo Rate Held at 6.50% | FY26 GDP 7.2%',
        description: 'Unanimous monetary policy hold announced at Mint Road HQ, Mumbai.',
        source: 'RBI Mumbai Desk',
        priority: 'normal',
        sentiment: 'Positive',
      },
      {
        id: 'ev-pl-3',
        timeSeconds: 116,
        type: 'topic',
        title: 'Market Close: BSE Sensex +482 PTS (82,140)',
        description: 'Domestic equities rally on legislative clarity and steady interest rates.',
        source: 'Dalal Street Ticker',
        priority: 'normal',
        sentiment: 'Positive',
      },
    ],
  },

  weather: {
    id: 'weather',
    storyId: 'story-weather',
    primaryLanguage: 'kn-IN',
    name: 'IMD ಯೆಲ್ಲೋ ಅಲರ್ಟ್: ಬೆಂಗಳೂರು ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ ಭಾರೀ ಮಳೆ ಎಚ್ಚರಿಕೆ',
    shortName: 'Bengaluru Weather (KN/EN)',
    channel: 'DD-SRT-03: Karnataka Disaster Alert Ingest',
    duration: 145,
    description:
      'Kannada & English emergency weather bulletin: IMD warns of 75mm rainfall across Bengaluru Urban; BBMP deploys dewatering teams at Bellandur & Ecospace.',
    rundownChapters: [
      {
        id: 'we-1',
        label: 'IMD ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ',
        timeRange: '19:15:00 - 19:15:30',
        startSeconds: 0,
        endSeconds: 30,
        type: 'intro',
      },
      {
        id: 'we-2',
        label: 'ಡಾಪ್ಲರ್ ರೇಡಾರ್ 75mm ಮಳೆ ಮಾಹಿತಿ',
        timeRange: '19:15:30 - 19:16:15',
        startSeconds: 30,
        endSeconds: 75,
        type: 'active-debate',
      },
      {
        id: 'we-3',
        label: 'ಬೆಳ್ಳಂದೂರು / ಇಕೋಸ್ಪೇಸ್ ವರದಿ',
        timeRange: '19:16:15 - 19:16:55',
        startSeconds: 75,
        endSeconds: 115,
        type: 'live-hit',
      },
      {
        id: 'we-4',
        label: 'BBMP ಸಹಾಯವಾಣಿ 1533 ಸಲಹೆ',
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
        originalLanguage: 'kn-IN',
        startSeconds: 0,
        endSeconds: 26,
        timestamp: '19:15:00',
        text: 'ಬೆಂಗಳೂರು ನಗರ ಮತ್ತು ಗ್ರಾಮಾಂತರ ಜಿಲ್ಲೆಗಳಿಗೆ ಭಾರತೀಯ ಹವಾಮಾನ ಇಲಾಖೆ (IMD) ಮುಂದಿನ ಆರು ಗಂಟೆಗಳ ಕಾಲ ಯೆಲ್ಲೋ ಅಲರ್ಟ್ ಘೋಷಿಸಿದೆ.',
        englishTranslation:
          'The India Meteorological Department (IMD) has issued a Yellow Alert for Bengaluru Urban and Rural districts for the next six hours.',
        keywords: ['IMD', 'ಯೆಲ್ಲೋ ಅಲರ್ಟ್', 'ಬೆಂಗಳೂರು ನಗರ', 'Yellow Alert'],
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
        originalLanguage: 'en-IN',
        startSeconds: 27,
        endSeconds: 68,
        timestamp: '19:15:27',
        text: 'Doppler radar imagery over Bengaluru shows convective cloud bands moving across Kengeri and Mahadevapura, bringing localized downpours exceeding 75 millimeters between 7:30 PM and 10:00 PM.',
        keywords: ['Doppler radar', 'Mahadevapura', '75 millimeters'],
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
        originalLanguage: 'en-IN',
        startSeconds: 69,
        endSeconds: 110,
        timestamp: '19:16:09',
        text: 'Reporting live from Bellandur Junction. BBMP storm water teams are running high-capacity dewatering pumps near Ecospace service lanes. Traffic police have issued advisories toward Sarjapur Road.',
        keywords: ['Bellandur Junction', 'BBMP', 'Ecospace', 'Sarjapur Road'],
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
        originalLanguage: 'kn-IN',
        startSeconds: 111,
        endSeconds: 145,
        timestamp: '19:16:51',
        text: 'ಸಾರ್ವಜನಿಕರ ನೆರವಿಗಾಗಿ BBMP 24x7 ನಿಯಂತ್ರಣ ಕೊಠಡಿ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ 1533 ಸಕ್ರಿಯವಾಗಿದೆ. ತಗ್ಗು ಪ್ರದೇಶದ ಅಂಡರ್‌ಪಾಸ್‌ಗಳಲ್ಲಿ ವಾಹನ ಸವಾರರು ಎಚ್ಚರಿಕೆ ವಹಿಸಲು ಕೋರಲಾಗಿದೆ.',
        englishTranslation:
          'The BBMP 24x7 control room helpline 1533 is active for public assistance. Motorists are advised to exercise caution around low-lying underpasses.',
        keywords: ['BBMP 1533', 'ಸಹಾಯವಾಣಿ', 'underpass advisory'],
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
        title: 'BREAKING: IMD YELLOW ALERT — BENGALURU URBAN',
        description: 'Thunderstorm & 75mm heavy rain warning issued for Mahadevapura & Bommanahalli.',
        source: 'IMD State Bureau (kn-IN)',
        priority: 'critical',
        sentiment: 'Urgent',
      },
      {
        id: 'ev-we-2',
        timeSeconds: 40,
        type: 'stat',
        title: 'Radar Ingest: 75 mm Peak Rainfall Forecast',
        description: 'Convective cloud band advancing toward Bellandur & ORR IT corridor.',
        source: 'Doppler Radar Ingest',
        priority: 'warning',
        sentiment: 'Critical',
      },
      {
        id: 'ev-we-3',
        timeSeconds: 85,
        type: 'dispatch',
        title: 'Field Update: BBMP Pumps Active at Ecospace',
        description: 'Correspondent Ananya Deshmukh confirms traffic diversion toward Sarjapur Road.',
        source: 'Bellandur Field Desk',
        priority: 'normal',
        sentiment: 'Neutral',
      },
    ],
  },
};

export interface StoryContextRecord {
  id: string;
  presetId: string;
  headline: string;
  status: 'ACTIVE' | 'INTERRUPTED' | 'RESUMED';
  totalAirtime: string;
  channels: string[];
  personnel: string[];
  interruptionDuration: string;
  originTimeSeconds: number;
  entities: DemoEntity[];
  historicalContext: string;
  relatedStories: {
    storyId: string;
    relation: string;
    sharedEntities: string[];
  }[];
  narrativeBefore: string;
  newInfoReceived: string;
  narrativeResumption: string;
  timelineSegments: {
    id: string;
    label: string;
    timeRange: string;
    seekSeconds: number;
    type: 'progression' | 'interruption' | 'resumption';
    summary: string;
  }[];
  quotes: {
    id: string;
    speaker: string;
    role: string;
    timestamp: string;
    seekSeconds: number;
    language: BroadcastAsrLanguage;
    text: string;
    englishTranslation?: string;
    audioDuration: string;
  }[];
}

export const STORY_CONTEXT_RECORDS: Record<string, StoryContextRecord> = {
  'story-transit': {
    id: 'story-transit',
    presetId: 'transit',
    historicalContext:
      'Continuity desk links this clearance to the 2023 ORR alignment revision and the Phase 2B airport-line funding debate tabled in the Karnataka Assembly.',
    relatedStories: [
      {
        storyId: 'story-parliament',
        relation:
          'State equity financing for the corridor was raised during the Lok Sabha digital infrastructure debate.',
        sharedEntities: ['Karnataka Cabinet', 'BMRCL'],
      },
      {
        storyId: 'story-weather',
        relation: 'An IMD rainfall cut-in interrupted this story’s live cabinet coverage.',
        sharedEntities: ['Outer Ring Road', 'Bellandur'],
      },
    ],
    headline: 'Karnataka Cabinet Clears ₹15,611 Cr Namma Metro Phase 3 ORR Corridor',
    status: 'RESUMED',
    totalAirtime: '00:24:18',
    channels: ['DD-SDI-01 (Karnataka Desk)', 'DD NEWS NATIONAL'],
    personnel: ['Priya Swaminathan (Anchor)', 'Rohan Sengupta (Vidhana Soudha)', 'Ananya Deshmukh (Bellandur)'],
    interruptionDuration: '00:04:12',
    originTimeSeconds: 46,
    entities: [
      { text: 'Karnataka Cabinet', type: 'ORG' },
      { text: '₹15,611 Crore', type: 'MONEY' },
      { text: 'Vidhana Soudha', type: 'LOC' },
      { text: 'BMRCL', type: 'ORG' },
      { text: 'Outer Ring Road', type: 'LOC' },
      { text: '31 Elevated Stations', type: 'STAT' },
    ],
    narrativeBefore:
      'Coverage opened with cabinet deliberations over central-state equity shares and revised BMRCL DPR alignment near Bellandur.',
    newInfoReceived:
      'During a 4m 12s IMD weather bulletin cut-in, CM signed an addendum ensuring zero residential displacement along Phase 3A.',
    narrativeResumption:
      'Returned live to Vidhana Soudha with unanimous cabinet passage confirmed (11-0) and immediate industry backing from ORRCA.',
    timelineSegments: [
      {
        id: 'seg-1',
        label: 'Cabinet Floor Review',
        timeRange: '20:02 - 20:06',
        seekSeconds: 0,
        type: 'progression',
        summary: 'Anchor summarized state equity financing and BMRCL DPR cost revisions.',
      },
      {
        id: 'seg-2',
        label: 'IMD Weather Flash Interruption',
        timeRange: '20:06 - 20:10',
        seekSeconds: 23,
        type: 'interruption',
        summary: '4m 12s emergency rainfall advisory cut-in for Bengaluru South & East.',
      },
      {
        id: 'seg-3',
        label: 'Resumed Coverage & Unanimous Vote',
        timeRange: '20:10 - Present',
        seekSeconds: 46,
        type: 'resumption',
        summary: 'Returned to Vidhana Soudha press room for ₹15,611 Cr approval & ORRCA statement.',
      },
    ],
    quotes: [
      {
        id: 'q-tr-1',
        speaker: 'Rohan Sengupta',
        role: 'State Bureau Chief',
        timestamp: '20:10:46',
        seekSeconds: 46,
        language: 'en-IN',
        text: 'The cabinet gave unanimous clearance to the revised DPR. 31 elevated stations from Silk Board to Hebbal will cut peak transit times by 45 percent.',
        audioDuration: '0:22',
      },
      {
        id: 'q-tr-2',
        speaker: 'BMRCL Spokesperson',
        role: 'Technical Briefing (kn-IN)',
        timestamp: '20:11:26',
        seekSeconds: 86,
        language: 'kn-IN',
        text: 'ನಮ್ಮ ಮೆಟ್ರೋ ಮೂರನೇ ಹಂತದ ಯೋಜನೆಗೆ ಸಂಪುಟ ಒಪ್ಪಿಗೆ ನೀಡಿದ್ದು, ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ ಖಾಸಗಿ ಮನೆಗಳ ಸ್ವಾಧೀನ ಇರುವುದಿಲ್ಲ.',
        englishTranslation:
          'Cabinet approved Namma Metro Phase 3 with zero private residential acquisition along Outer Ring Road.',
        audioDuration: '0:18',
      },
      {
        id: 'q-tr-3',
        speaker: 'Anand Kulkarni',
        role: 'ORRCA President',
        timestamp: '20:12:23',
        seekSeconds: 143,
        language: 'en-IN',
        text: 'Over 6.5 lakh professionals commute along this stretch daily. Integrated feeder bays at Kadubeesanahalli are a decisive boost.',
        audioDuration: '0:20',
      },
    ],
  },
  'story-parliament': {
    id: 'story-parliament',
    presetId: 'parliament',
    historicalContext:
      'Tracks the Digital Personal Data Protection Act, 2023 and the RBI’s February 2026 policy hold, with state infrastructure approvals feeding the national build-out.',
    relatedStories: [
      {
        storyId: 'story-transit',
        relation:
          'Karnataka’s ₹15,611 Cr metro approval is a state-level input to the national infrastructure pipeline.',
        sharedEntities: ['₹15,611 Crore', 'Lok Sabha'],
      },
      {
        storyId: 'story-weather',
        relation:
          'Monsoon disaster advisories shape the bill’s sovereign cloud and emergency-response clauses.',
        sharedEntities: ['IMD Bengaluru'],
      },
    ],
    headline: 'Lok Sabha Clears Digital Infrastructure Bill; RBI Holds Repo Rate at 6.50%',
    status: 'ACTIVE',
    totalAirtime: '00:15:30',
    channels: ['DD-SDI-02 (Sansad Feed)', 'MINT STREET ECONOMY'],
    personnel: ['Vikram Malhotra (New Delhi)', 'Deepak Narayanan (RBI Mumbai)'],
    interruptionDuration: 'None',
    originTimeSeconds: 0,
    entities: [
      { text: 'Lok Sabha', type: 'ORG' },
      { text: 'RBI MPC', type: 'ORG' },
      { text: '6.50% Repo Rate', type: 'STAT' },
      { text: '7.2% GDP', type: 'STAT' },
      { text: 'BSE Sensex 82,140', type: 'MONEY' },
    ],
    narrativeBefore:
      'Lok Sabha opened a four-hour legislative debate on data fiduciary compliance timelines and sovereign cloud rules.',
    newInfoReceived:
      'RBI Monetary Policy Committee concurrently voted to hold the repo rate at 6.50% and maintained FY26 GDP forecast at 7.2%.',
    narrativeResumption:
      'Dual national-economy desk tracking Sensex +482 pt close and rupee strengthening to ₹83.82/USD.',
    timelineSegments: [
      {
        id: 'seg-pl-1',
        label: 'Sansad Voice Vote Passage',
        timeRange: '18:00 - 18:00:30',
        seekSeconds: 0,
        type: 'progression',
        summary: 'Lok Sabha passes Digital Infrastructure & Data Security Bill.',
      },
      {
        id: 'seg-pl-2',
        label: 'RBI Policy Hold & Market Close',
        timeRange: '18:00:30 - Present',
        seekSeconds: 29,
        type: 'resumption',
        summary: 'Mumbai desk relays Governor Shaktikanta Das briefing & BSE Sensex close.',
      },
    ],
    quotes: [
      {
        id: 'q-pl-1',
        speaker: 'Vikram Malhotra',
        role: 'Parliament Anchor (hi-IN)',
        timestamp: '18:00:00',
        seekSeconds: 0,
        language: 'hi-IN',
        text: 'लोकसभा ने चार घंटे की चर्चा के बाद राष्ट्रीय डिजिटल अवसंरचना एवं डेटा सुरक्षा विधेयक को ध्वनि मत से पारित कर दिया है।',
        englishTranslation:
          'The Lok Sabha passed the National Digital Infrastructure and Data Security Bill by voice vote after a four-hour debate.',
        audioDuration: '0:24',
      },
      {
        id: 'q-pl-2',
        speaker: 'Shaktikanta Das',
        role: 'RBI Governor',
        timestamp: '18:01:11',
        seekSeconds: 71,
        language: 'en-IN',
        text: 'The Indian financial sector remains resilient with strong capital buffers. Inflation is moderating steadily toward our four percent target band.',
        audioDuration: '0:28',
      },
    ],
  },
  'story-weather': {
    id: 'story-weather',
    presetId: 'weather',
    historicalContext:
      'Extends the August 2026 Bellandur flood advisories and BBMP’s pre-monsoon storm-water drain audit across the ORR IT corridor.',
    relatedStories: [
      {
        storyId: 'story-transit',
        relation:
          'Phase 3 metro construction intersects the flood-prone Bellandur and Ecospace corridor.',
        sharedEntities: ['Bellandur Junction', 'Outer Ring Road'],
      },
      {
        storyId: 'story-parliament',
        relation:
          'Civic disaster-response funding is tied to the national infrastructure and data-security bill.',
        sharedEntities: ['BBMP Helpline 1533'],
      },
    ],
    headline: 'IMD Yellow Alert for Bengaluru Urban: 75mm Rainfall & BBMP Drain Ops',
    status: 'ACTIVE',
    totalAirtime: '00:11:45',
    channels: ['DD-SRT-03 (Disaster Alert)'],
    personnel: ['Priya Swaminathan (Anchor)', 'Dr. Ramesh Kumar (IMD)', 'Ananya Deshmukh (Bellandur)'],
    interruptionDuration: 'None',
    originTimeSeconds: 0,
    entities: [
      { text: 'IMD Bengaluru', type: 'ORG' },
      { text: '75 mm Rain', type: 'STAT' },
      { text: 'Bellandur Junction', type: 'LOC' },
      { text: 'BBMP Helpline 1533', type: 'POLICY' },
    ],
    narrativeBefore:
      'IMD Bengaluru issued an evening Yellow Alert tracking convective clouds moving east across Kengeri and Mahadevapura.',
    newInfoReceived:
      'Bellandur Junction field team confirmed BBMP dewatering pump deployment near Ecospace service lanes.',
    narrativeResumption:
      'Continuous civic advisory running with BBMP 24x7 helpline 1533 ticker overlay.',
    timelineSegments: [
      {
        id: 'seg-we-1',
        label: 'IMD Yellow Alert Issued',
        timeRange: '19:15 - 19:15:30',
        seekSeconds: 0,
        type: 'interruption',
        summary: 'Emergency Bengaluru Urban convective rain bulletin.',
      },
      {
        id: 'seg-we-2',
        label: 'Bellandur Pump Ops & Helpline 1533',
        timeRange: '19:16 - Present',
        seekSeconds: 69,
        type: 'resumption',
        summary: 'On-ground verification at Ecospace & traffic diversion toward Sarjapur Road.',
      },
    ],
    quotes: [
      {
        id: 'q-we-1',
        speaker: 'Priya Swaminathan',
        role: 'Anchor (kn-IN)',
        timestamp: '19:15:00',
        seekSeconds: 0,
        language: 'kn-IN',
        text: 'ಬೆಂಗಳೂರು ನಗರ ಮತ್ತು ಗ್ರಾಮಾಂತರ ಜಿಲ್ಲೆಗಳಿಗೆ ಭಾರತೀಯ ಹವಾಮಾನ ಇಲಾಖೆ (IMD) ಮುಂದಿನ ಆರು ಗಂಟೆಗಳ ಕಾಲ ಯೆಲ್ಲೋ ಅಲರ್ಟ್ ಘೋಷಿಸಿದೆ.',
        englishTranslation:
          'IMD has issued a Yellow Alert for Bengaluru Urban and Rural districts for the next six hours.',
        audioDuration: '0:20',
      },
    ],
  },
};

export interface ArchiveEvidenceSnippet {
  id: string;
  storyId: string;
  presetId: string;
  seekSeconds: number;
  speaker: string;
  speakerRole: string;
  channel: string;
  date: string;
  daysAgo: number;
  timestamp: string;
  transcriptRef: string;
  audioDuration: string;
  language: BroadcastAsrLanguage;
  text: string;
  englishTranslation?: string;
  highlightWords: string[];
  type: 'quote' | 'ocr' | 'breaking' | 'session';
}

export const INITIAL_ARCHIVE_CORPUS: ArchiveEvidenceSnippet[] = [
  {
    id: 'ev-mem-1',
    storyId: 'story-transit',
    presetId: 'transit',
    seekSeconds: 46,
    speaker: 'Rohan Sengupta',
    speakerRole: 'Vidhana Soudha Bureau Chief',
    channel: 'DD-SDI-01 Karnataka',
    date: 'Today',
    daysAgo: 0,
    timestamp: '20:10:46 IST',
    transcriptRef: 'TR-KA-2026-104',
    audioDuration: '0:22',
    language: 'en-IN',
    text: 'The cabinet gave unanimous clearance to the revised DPR for the 44.65 km ₹15,611 Crore Outer Ring Road corridor with 31 elevated stations.',
    highlightWords: ['unanimous clearance', '44.65 km', '₹15,611 Crore', '31 elevated stations'],
    type: 'breaking',
  },
  {
    id: 'ev-mem-2',
    storyId: 'story-transit',
    presetId: 'transit',
    seekSeconds: 86,
    speaker: 'BMRCL Spokesperson',
    speakerRole: 'Metro Bhavan Official',
    channel: 'DD-SDI-01 Karnataka',
    date: 'Today',
    daysAgo: 0,
    timestamp: '20:11:26 IST',
    transcriptRef: 'TR-KA-2026-105',
    audioDuration: '0:18',
    language: 'kn-IN',
    text: 'ನಮ್ಮ ಮೆಟ್ರೋ ಮೂರನೇ ಹಂತದ ಯೋಜನೆಗೆ ಸಂಪುಟ ಒಪ್ಪಿಗೆ ನೀಡಿದ್ದು, ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ ಖಾಸಗಿ ಮನೆಗಳ ಸ್ವಾಧೀನ ಇರುವುದಿಲ್ಲ.',
    englishTranslation:
      'Cabinet approved Namma Metro Phase 3 with zero private residential acquisition along Outer Ring Road.',
    highlightWords: ['ನಮ್ಮ ಮೆಟ್ರೋ', 'ಮೂರನೇ ಹಂತದ', 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ'],
    type: 'quote',
  },
  {
    id: 'ev-mem-3',
    storyId: 'story-parliament',
    presetId: 'parliament',
    seekSeconds: 0,
    speaker: 'Vikram Malhotra',
    speakerRole: 'National Desk Anchor',
    channel: 'DD-SDI-02 Sansad',
    date: 'Today',
    daysAgo: 0,
    timestamp: '18:00:00 IST',
    transcriptRef: 'TR-IN-2026-089',
    audioDuration: '0:24',
    language: 'hi-IN',
    text: 'लोकसभा ने चार घंटे की चर्चा के बाद राष्ट्रीय डिजिटल अवसंरचना एवं डेटा सुरक्षा विधेयक को ध्वनि मत से पारित कर दिया है।',
    englishTranslation:
      'The Lok Sabha passed the National Digital Infrastructure and Data Security Bill by voice vote after a four-hour debate.',
    highlightWords: ['लोकसभा', 'डेटा सुरक्षा विधेयक', 'ध्वनि मत'],
    type: 'breaking',
  },
  {
    id: 'ev-mem-4',
    storyId: 'story-weather',
    presetId: 'weather',
    seekSeconds: 69,
    speaker: 'Ananya Deshmukh',
    speakerRole: 'Infrastructure Correspondent',
    channel: 'DD-SRT-03 Alert',
    date: 'Yesterday',
    daysAgo: 1,
    timestamp: '19:16:09 IST',
    transcriptRef: 'TR-KA-2026-071',
    audioDuration: '0:21',
    language: 'en-IN',
    text: 'BBMP storm water drain teams are operating dewatering pumps near Ecospace service lanes; traffic diverted toward Sarjapur Road.',
    highlightWords: ['BBMP', 'dewatering pumps', 'Ecospace', 'Sarjapur Road'],
    type: 'quote',
  },
  {
    id: 'ev-mem-5',
    storyId: 'story-transit',
    presetId: 'transit',
    seekSeconds: 113,
    speaker: 'Display Studio OCR',
    speakerRole: 'On-Air CG Slate',
    channel: 'DD-SDI-01 Karnataka',
    date: '3 Days Ago',
    daysAgo: 3,
    timestamp: '17:30:10 IST',
    transcriptRef: 'OCR-KA-2026-042',
    audioDuration: '0:12',
    language: 'en-IN',
    text: 'ON-SCREEN SLATE: BMRCL & ORRCA JOINT COORDINATION CELL — INDIGENOUS CBTC SIGNALING APPROVED UNDER MAKE IN INDIA.',
    highlightWords: ['BMRCL', 'ORRCA', 'CBTC SIGNALING', 'MAKE IN INDIA'],
    type: 'ocr',
  },
];
