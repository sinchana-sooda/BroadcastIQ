/**
 * BroadcastIQ - Media Ingestion & Playback Engine
 * Handles Web Audio API visualization, language-aware Speech Synthesis playback,
 * custom audio/video file playback + time sync, and echo-free microphone capture.
 */

import type { BroadcastAsrLanguage } from '../i18n/types.ts';

export interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

export type MediaKind = 'audio' | 'video';

export class BroadcastAudioEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private mediaElement: HTMLMediaElement | null = null;
  private audioObjectUrl: string | null = null;
  private audioSourceNode: MediaElementAudioSourceNode | null = null;
  // A MediaElementAudioSourceNode may only be created once per media element.
  // Keep nodes for reused <video> elements so reloads can reconnect instead of
  // attempting createMediaElementSource() a second time (which throws).
  private mediaSourceNodes = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
  private oscillatorNode: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private ownsMediaElement = false;

  public isMuted = false;
  public volume = 0.8;
  public speechSynthEnabled = true;
  private playbackRate = 1;
  public loadedMediaKind: MediaKind | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();

      // Main playback analyser routed to speakers
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.gainNode = this.audioCtx.createGain();
      // Full-range gain for uploaded media. The ambient oscillator has its own
      // low pre-gain (0.015), so it stays subtle without attenuating real audio.
      this.gainNode.gain.value = this.isMuted ? 0 : this.volume;
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);

      // Isolated mic analyser NOT connected to destination (prevents speaker echo/feedback)
      this.micAnalyser = this.audioCtx.createAnalyser();
      this.micAnalyser.fftSize = 128;
      this.micAnalyser.smoothingTimeConstant = 0.8;
    }

    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    return this.audioCtx;
  }

  public getAnalyser(): AnalyserNode {
    this.getAudioContext();
    return this.analyser!;
  }

  public getFrequencyData(array: Uint8Array<ArrayBuffer>, useMic = false): void {
    const target = useMic ? this.micAnalyser : this.analyser;
    if (target) {
      target.getByteFrequencyData(array);
    }
  }

  /**
   * Subtle studio carrier hum when playing demo audio
   */
  public startAmbientTone(): void {
    try {
      const ctx = this.getAudioContext();
      if (this.oscillatorNode) return;

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      oscGain.gain.setValueAtTime(this.isMuted ? 0 : 0.015, ctx.currentTime);

      osc.connect(oscGain);
      if (this.analyser) {
        oscGain.connect(this.analyser);
      }

      osc.start();
      this.oscillatorNode = osc;
    } catch {
      // Browser autoplay policy may block AudioContext prior to interaction
    }
  }

  public stopAmbientTone(): void {
    if (this.oscillatorNode) {
      try {
        this.oscillatorNode.stop();
        this.oscillatorNode.disconnect();
      } catch {
        // Ignored
      }
      this.oscillatorNode = null;
    }
  }

  /**
   * Language-aware Web Speech Synthesis readback for demo bulletins
   */
  public speakSegment(
    text: string,
    speakerRole: 'anchor' | 'reporter' | 'guest',
    language: BroadcastAsrLanguage = 'en-IN',
    onEnd?: () => void
  ): void {
    if (!this.speechSynthEnabled || this.isMuted || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.volume = this.volume;

      // Attempt to match a voice supporting the requested language code
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = language.split('-')[0].toLowerCase();
      const exactVoice = voices.find((v) => v.lang.toLowerCase() === language.toLowerCase());
      const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (exactVoice) utterance.voice = exactVoice;
      else if (prefixVoice) utterance.voice = prefixVoice;

      if (speakerRole === 'anchor') {
        utterance.rate = 1.02;
        utterance.pitch = 1.0;
      } else if (speakerRole === 'reporter') {
        utterance.rate = 1.06;
        utterance.pitch = 1.04;
      } else {
        utterance.rate = 0.96;
        utterance.pitch = 0.95;
      }

      utterance.onend = () => {
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      // Handled gracefully
    }
  }

  public stopSpeech(): void {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignored
      }
    }
  }

  /**
   * Custom Media File Playback (audio or video). For video, pass the <video> element
   * so the same element drives both playback and the visible preview.
   */
  public loadCustomMediaFile(
    file: File,
    kind: MediaKind,
    providedElement?: HTMLVideoElement | HTMLAudioElement | null
  ): Promise<number> {
    return new Promise((resolve, reject) => {
      this.stopCustomMedia();

      const url = URL.createObjectURL(file);
      this.audioObjectUrl = url;

      const media =
        providedElement ||
        (kind === 'video' ? document.createElement('video') : new Audio());
      this.ownsMediaElement = !providedElement;

      media.src = url;
      media.preload = 'metadata';
      media.crossOrigin = 'anonymous';
      media.playbackRate = this.playbackRate;
      media.volume = this.isMuted ? 0 : this.volume;
      // Keep video audio routed through our analyser/gain when possible.
      if (media instanceof HTMLVideoElement) {
        media.muted = false;
        media.playsInline = true;
      }

      this.mediaElement = media;
      this.loadedMediaKind = kind;

      const cleanupOnError = (err: unknown) => {
        this.stopCustomMedia();
        reject(err);
      };

      media.onloadedmetadata = () => {
        try {
          const ctx = this.getAudioContext();
          // createMediaElementSource can only be called once per element.
          // Reuse the node for a given element and reconnect it after stop().
          let source = this.mediaSourceNodes.get(media);
          if (!source) {
            try {
              source = ctx.createMediaElementSource(media);
              this.mediaSourceNodes.set(media, source);
            } catch {
              // Source creation failed; playback can still use the element directly.
            }
          }
          if (source && this.analyser) {
            try { source.connect(this.analyser); } catch { /* duplicate connection */ }
            this.audioSourceNode = source;
          }
        } catch {
          // Playback still works even if analyser routing fails.
        }
        this.syncMediaElementVolume();
        resolve(Number.isFinite(media.duration) ? media.duration : 120);
      };

      media.onerror = () => {
        cleanupOnError(new Error('Unsupported or unreadable media file.'));
      };

      // Trigger load for provided elements.
      try {
        media.load();
      } catch {
        // Some browsers load automatically when src is set.
      }
    });
  }

  /** Backward-compatible alias used by existing audio flow. */
  public loadCustomAudioFile(file: File): Promise<number> {
    return this.loadCustomMediaFile(file, 'audio');
  }

  public attachMediaElement(element: HTMLVideoElement | null): void {
    if (this.mediaElement instanceof HTMLVideoElement && this.mediaElement !== element) {
      // no-op: element is managed by loadCustomMediaFile
    }
    if (!element && this.loadedMediaKind === 'video') {
      // keep engine state; view owns element lifecycle
    }
  }

  public playCustomMedia(): void {
    if (this.mediaElement) {
      this.getAudioContext();
      this.syncMediaElementVolume();
      if (this.mediaElement.ended) {
        this.mediaElement.currentTime = 0;
      }
      void this.mediaElement.play().catch(() => {});
    }
  }

  public pauseCustomMedia(): void {
    if (this.mediaElement) {
      this.mediaElement.pause();
    }
  }

  public seekCustomMedia(seconds: number): void {
    if (this.mediaElement) {
      this.mediaElement.currentTime = Math.max(0, seconds);
    }
  }

  public setCustomMediaPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    if (this.mediaElement) {
      this.mediaElement.playbackRate = rate;
    }
  }

  public getCustomMediaCurrentTime(): number | null {
    const current = this.getCustomMediaCurrentTimePrecise();
    return current === null ? null : Math.floor(current);
  }

  /** Fractional playback position for frame-accurate transcript highlighting. */
  public getCustomMediaCurrentTimePrecise(): number | null {
    if (!this.mediaElement) return null;
    const current = this.mediaElement.currentTime;
    return Number.isFinite(current) ? current : null;
  }

  public isCustomMediaEnded(): boolean {
    return this.mediaElement?.ended ?? false;
  }

  /**
   * When audio is routed through the Web Audio graph, the gain node owns the
   * output level. Otherwise the element owns it. Avoid applying volume twice.
   */
  private syncMediaElementVolume(): void {
    if (!this.mediaElement) return;
    this.mediaElement.volume = this.audioSourceNode
      ? 1
      : this.isMuted
        ? 0
        : this.volume;
  }

  public stopCustomMedia(): void {
    if (this.mediaElement) {
      // Detach stale handlers before clearing src so a late error event cannot
      // tear down a newly loaded file.
      this.mediaElement.onloadedmetadata = null;
      this.mediaElement.onerror = null;
      try {
        this.mediaElement.pause();
      } catch {
        // ignored
      }
      if (this.ownsMediaElement) {
        this.mediaElement.src = '';
      } else {
        // For provided video element, clear src to release blob but keep element mounted.
        this.mediaElement.removeAttribute('src');
        try {
          this.mediaElement.load();
        } catch {
          // ignored
        }
      }
      this.mediaElement = null;
    }
    if (this.audioObjectUrl) {
      URL.revokeObjectURL(this.audioObjectUrl);
      this.audioObjectUrl = null;
    }
    if (this.audioSourceNode) {
      try {
        this.audioSourceNode.disconnect();
      } catch {
        // Ignored
      }
      this.audioSourceNode = null;
    }
    this.loadedMediaKind = null;
    this.ownsMediaElement = false;
  }

  // Backward-compatible aliases
  public playCustomAudio(): void { this.playCustomMedia(); }
  public pauseCustomAudio(): void { this.pauseCustomMedia(); }
  public seekCustomAudio(seconds: number): void { this.seekCustomMedia(seconds); }
  public setCustomAudioPlaybackRate(rate: number): void { this.setCustomMediaPlaybackRate(rate); }
  public getCustomAudioCurrentTime(): number | null { return this.getCustomMediaCurrentTime(); }
  public stopCustomAudio(): void { this.stopCustomMedia(); }

  /**
   * Echo-free Microphone Capture for Live ASR
   */
  public async startMicrophone(): Promise<MediaStream> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.micStream = stream;

    const ctx = this.getAudioContext();
    this.micSource = ctx.createMediaStreamSource(stream);
    if (this.micAnalyser) {
      this.micSource.connect(this.micAnalyser);
    }

    return stream;
  }

  public stopMicrophone(): void {
    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
      this.micStream = null;
    }
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {
        // Ignored
      }
      this.micSource = null;
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(
        this.isMuted ? 0 : this.volume,
        this.audioCtx.currentTime
      );
    }
    this.syncMediaElementVolume();
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopSpeech();
    }
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(
        muted ? 0 : this.volume,
        this.audioCtx.currentTime
      );
    }
    this.syncMediaElementVolume();
  }

  public cleanup(): void {
    this.stopSpeech();
    this.stopAmbientTone();
    this.stopCustomMedia();
    this.stopMicrophone();
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      void this.audioCtx.close().catch(() => {});
    }
  }
}

export const broadcastAudioEngine = new BroadcastAudioEngine();
