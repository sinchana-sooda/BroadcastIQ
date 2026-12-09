/**
 * BroadcastIQ — India-Focused Multilingual Architecture
 * Supports English (en), Hindi (hi), and Kannada (kn) out of the box,
 * with extensible language registry slots for Tamil, Telugu, Malayalam, Marathi, and Bengali.
 */

export type UiLanguage = 'en' | 'hi' | 'kn';

export type FutureIndianLanguage = 'ta' | 'te' | 'ml' | 'mr' | 'bn';
export type AnyIndianLanguage = UiLanguage | FutureIndianLanguage;

export type BroadcastAsrLanguage = 'en-IN' | 'hi-IN' | 'kn-IN';
export type SpokenLanguageSetting = BroadcastAsrLanguage | 'auto';
export type TranscriptLanguage = UiLanguage;

export const SPOKEN_LANGUAGE_OPTIONS: {
  code: SpokenLanguageSetting;
  label: string;
}[] = [
  { code: 'auto', label: 'Auto-detect from audio' },
  { code: 'en-IN', label: 'English (India) — en-IN' },
  { code: 'hi-IN', label: 'हिन्दी (भारत) — hi-IN' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ (ಭಾರತ) — kn-IN' },
];

export const TRANSCRIPT_LANGUAGE_OPTIONS: {
  code: TranscriptLanguage;
  label: string;
  bcp47: string;
}[] = [
  { code: 'en', label: 'English', bcp47: 'en-IN' },
  { code: 'hi', label: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
];

export function toBroadcastLanguage(code: string): BroadcastAsrLanguage | null {
  const normalized = code.trim().toLowerCase().split('-')[0];
  if (normalized === 'en') return 'en-IN';
  if (normalized === 'hi') return 'hi-IN';
  if (normalized === 'kn') return 'kn-IN';
  return null;
}

export function transcriptLanguageToBroadcastLanguage(
  code: TranscriptLanguage
): BroadcastAsrLanguage {
  const option = TRANSCRIPT_LANGUAGE_OPTIONS.find((item) => item.code === code);
  return (option?.bcp47 ?? 'en-IN') as BroadcastAsrLanguage;
}

export interface LanguagePackMetadata {
  code: AnyIndianLanguage;
  nativeLabel: string;
  englishName: string;
  bcp47: string;
  shortTag: string;
  isAvailable: boolean;
}

export const UI_LANGUAGE_REGISTRY: LanguagePackMetadata[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English (India)', bcp47: 'en-IN', shortTag: 'EN', isAvailable: true },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', bcp47: 'hi-IN', shortTag: 'हिं', isAvailable: true },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishName: 'Kannada', bcp47: 'kn-IN', shortTag: 'ಕನ್ನ', isAvailable: true },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', bcp47: 'ta-IN', shortTag: 'தமி', isAvailable: false },
  { code: 'te', nativeLabel: 'తెలుగు', englishName: 'Telugu', bcp47: 'te-IN', shortTag: 'తె', isAvailable: false },
  { code: 'ml', nativeLabel: 'മലയാളം', englishName: 'Malayalam', bcp47: 'ml-IN', shortTag: 'മല', isAvailable: false },
  { code: 'mr', nativeLabel: 'मराठी', englishName: 'Marathi', bcp47: 'mr-IN', shortTag: 'म', isAvailable: false },
  { code: 'bn', nativeLabel: 'বাংলা', englishName: 'Bengali', bcp47: 'bn-IN', shortTag: 'বাং', isAvailable: false },
];

export const BROADCAST_ASR_LANGUAGES: {
  code: BroadcastAsrLanguage;
  uiCode: UiLanguage;
  label: string;
  nativeLabel: string;
  note: string;
}[] = [
  {
    code: 'en-IN',
    uiCode: 'en',
    label: 'English (India)',
    nativeLabel: 'English (IN)',
    note: 'Web Speech API (Chrome/Edge) + Whisper en-IN ready',
  },
  {
    code: 'hi-IN',
    uiCode: 'hi',
    label: 'Hindi (India)',
    nativeLabel: 'हिन्दी (भारत)',
    note: 'Requires browser Hindi ASR support & Devanagari voice pack',
  },
  {
    code: 'kn-IN',
    uiCode: 'kn',
    label: 'Kannada (India)',
    nativeLabel: 'ಕನ್ನಡ (ಭಾರತ)',
    note: 'Requires Chromium cloud ASR support for kn-IN',
  },
];

export interface TranslationDictionary {
  app: {
    brandSubtitle: string;
    overviewDesk: string;
    moduleFocus: string;
    searchPlaceholderShort: string;
    searchNewsroom: string;
    apiLive: string;
    apiStandby: string;
    probeApi: string;
    apiOfflineHint: string;
    ingestSync: string;
    ingestStandby: string;
    uiLanguageLabel: string;
    broadcastLanguageLabel: string;
    footerSystemSpec: string;
    confirmTitle: string;
    confirmCancel: string;
    confirmProceed: string;
    confirmResetBody: string;
    demoDataNotice: string;
    close: string;
    monitorBackdrop: string;
    backdropStudio: string;
    backdropNewsroom: string;
    backdropDark: string;
    generateFromStory: string;
    filterBySpeaker: string;
    filterByDate: string;
    clickToSearch: string;
    simulatedMap: string;
    demoPositions: string;
  };
  modules: {
    commandCenterName: string;
    commandCenterTagline: string;
    liveIntelligenceName: string;
    liveIntelligenceTagline: string;
    storyContextName: string;
    storyContextTagline: string;
    fieldConnectName: string;
    fieldConnectTagline: string;
    displayStudioName: string;
    displayStudioTagline: string;
    broadcastMemoryName: string;
    broadcastMemoryTagline: string;
  };
  live: {
    title: string;
    monitorTitle: string;
    onAir: string;
    standby: string;
    presetFeeds: string;
    switchPreset: string;
    uploadAudio: string;
    uploadMedia: string;
    uploadVideo: string;
    transcribeMedia: string;
    transcribingMedia: string;
    transcribingMediaNotice: string;
    transcriptionCompleted: string;
    transcriptionFailed: string;
    backendUnavailable: string;
    spokenLanguage: string;
    viewerTranscriptLanguage: string;
    autoDetect: string;
    detectedLanguage: string;
    translateToViewer: string;
    translating: string;
    translationNotice: string;
    translationCompleted: string;
    translationFailed: string;
    translationUnavailable: string;
    translationAlignmentFailed: string;
    viewerTranslationBadge: string;
    sameLanguageNotice: string;
    liveMicIngest: string;
    stopMic: string;
    resetSession: string;
    play: string;
    pause: string;
    restart: string;
    voiceReadbackOn: string;
    voiceReadbackOff: string;
    speed: string;
    autoScrollOn: string;
    autoScrollOff: string;
    liveStreamMode: string;
    fullRundownMode: string;
    searchTranscriptPlaceholder: string;
    allSpeakers: string;
    speakerAnchor: string;
    speakerReporter: string;
    speakerGuest: string;
    clearFilter: string;
    toGraphic: string;
    copyQuote: string;
    detectedEvents: string;
    eventFilterAll: string;
    eventFilterBreaking: string;
    eventFilterEntities: string;
    eventFilterTopics: string;
    rundownTimeline: string;
    seekToChapterHint: string;
    awaitingFeed: string;
    loadDemoFeedCta: string;
    noMatchingSegments: string;
    asrLangTitle: string;
    asrOriginalBadge: string;
    asrTranslationBadge: string;
    showTranslationToggle: string;
    browserSpeechUnavailable: string;
    customAudioNotice: string;
    customVideoNotice: string;
    mediaTranscriptEmpty: string;
    demoFeedBadge: string;
    focusModule: string;
    trackStory: string;
    jumpToMoment: string;
    transcriptTitle: string;
    micTranscriptTitle: string;
    sourceChannel: string;
    scrubBar: string;
    toggleMute: string;
    volume: string;
    entityPrefix: string;
    segmentsCount: string;
    timedEventsCount: string;
    sessionEvent: string;
    toastQuoteCopied: string;
  };
  story: {
    title: string;
    subtitle: string;
    selectDossier: string;
    statusActive: string;
    statusInterrupted: string;
    statusResumed: string;
    totalAirtime: string;
    interruptionDuration: string;
    personnel: string;
    visualTimeline: string;
    narrativeDelta: string;
    beforeInterruption: string;
    duringInterruption: string;
    resumptionSynthesis: string;
    verifiedSoundbites: string;
    linkedLiveEvents: string;
    linkedFieldUpdates: string;
    extractedEntities: string;
    returnToBroadcast: string;
    sendToDisplayStudio: string;
    expandModule: string;
    demoContextTag: string;
    indexedCount: string;
    clipsCount: string;
    eventsCount: string;
    dispatchesCount: string;
    fieldLink: string;
    relatedContextTitle: string;
    relatedContextSubtitle: string;
    historicalContext: string;
    relatedDossiers: string;
    openDossier: string;
    openInArchive: string;
    linkedEntities: string;
    phaseLabel: string;
  };
  field: {
    title: string;
    subtitle: string;
    bengaluruSector: string;
    nationalBureaus: string;
    simulatedTelemetryNotice: string;
    dispatchesTitle: string;
    filterAll: string;
    pushToLive: string;
    sendToDisplay: string;
    viewInStory: string;
    newFieldReportBtn: string;
    submitReportBtn: string;
    reporterLabel: string;
    locationLabel: string;
    storyTagLabel: string;
    updatePlaceholder: string;
    fieldVoiceNote: string;
    deployment: string;
    linkType: string;
    battery: string;
    simulatedUnitBadge: string;
    dispatchUpdateLabel: string;
    routesToLiveDesk: string;
    urgent: string;
    standard: string;
    urgentFieldAlert: string;
    simulatedPositions: string;
    sectorLabel: string;
    bengaluruDemo: string;
    delhiMumbaiDemo: string;
    dispatchCount: string;
    bengaluruBureaus: string;
    delhiMumbai: string;
    assignedStory: string;
    noAssignedStory: string;
  };
  display: {
    title: string;
    subtitle: string;
    assetQueue: string;
    newAsset: string;
    filterAll: string;
    filterPending: string;
    filterApproved: string;
    filterOnAir: string;
    filterDraft: string;
    programOutputPreview: string;
    safeGuidesOn: string;
    safeGuidesOff: string;
    actionSafeLabel: string;
    titleSafeLabel: string;
    pgmOnAir: string;
    previewBus: string;
    brandRegion: string;
    breakingNews: string;
    newsWire: string;
    dataBrief: string;
    verifiedBadge: string;
    liveBureauLink: string;
    liveBadge: string;
    takeOnAir: string;
    approveForAir: string;
    requestRevision: string;
    rejectAsset: string;
    exportPng: string;
    exportCueJson: string;
    headlineLabel: string;
    sublineLabel: string;
    storyBindingLabel: string;
    templateTypeLabel: string;
    templateLowerThird: string;
    templateBreakingBanner: string;
    templateTicker: string;
    templateStatistic: string;
    templateLocationCard: string;
    revisionCommentPlaceholder: string;
    submitRevision: string;
    cancel: string;
    confirmRejectBody: string;
    importStoryHeadline: string;
    latestLiveEvent: string;
    propertiesTitle: string;
    createdLabel: string;
    signOffLabel: string;
    pendingReview: string;
    noAssetHeadline: string;
    noAssetSubline: string;
    toastGeneratedFromStory: string;
    toastImportedEvent: string;
    toastExportedPng: string;
    toastExportedCue: string;
  };
  memory: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    queryArchiveBtn: string;
    clearSearchBtn: string;
    allEvidence: string;
    spokenQuotes: string;
    onScreenOcr: string;
    breakingAlerts: string;
    sessionCapturedFilter: string;
    allSpeakers: string;
    fullCorpus: string;
    past24Hours: string;
    past7Days: string;
    commonInquiries: string;
    evidenceMatches: string;
    groundedProof: string;
    noResultsTitle: string;
    noResultsDesc: string;
    openInStory: string;
    openInLive: string;
    sendToGraphic: string;
    copyCitation: string;
    mentionFrequency: string;
    topSpeakers: string;
    correlatedEntities: string;
    verifiedSource: string;
    sessionCaptureBadge: string;
    recordsCount: string;
    speakersCount: string;
    toastCitationCopied: string;
  };
  commandBar: {
    placeholder: string;
    studioModules: string;
    operationalActions: string;
    reviewPendingGraphics: string;
    inspectFieldDispatches: string;
    openStoryTimeline: string;
    tipEsc: string;
  };
}
