/**
 * BroadcastIQ - Audio Ingestion & Playback Engine
 * Handles Web Audio API visualization, Speech Synthesis playback, custom file audio, and microphone ingestion.
 */

export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

export class BroadcastAudioEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private audioSourceNode: MediaElementAudioSourceNode | null = null;
  private oscillatorNode: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;

  public isMuted = false;
  public volume = 0.8;
  public speechSynthEnabled = true;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = this.isMuted ? 0 : this.volume * 0.15;
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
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

  public getFrequencyData(array: Uint8Array<ArrayBuffer>): void {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(array);
    }
  }

  /**
   * Play synthetic broadcast room tone / subtle carrier when playing demo
   */
  public startAmbientTone(): void {
    try {
      const ctx = this.getAudioContext();
      if (this.oscillatorNode) return;

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // low broadcast hum
      oscGain.gain.setValueAtTime(this.isMuted ? 0 : 0.02, ctx.currentTime);

      osc.connect(oscGain);
      if (this.analyser) {
        oscGain.connect(this.analyser);
      }

      osc.start();
      this.oscillatorNode = osc;
    } catch {
      // AudioContext could be blocked by browser autoplay policy before user interaction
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
   * Speak a transcript segment using Web Speech Synthesis
   */
  public speakSegment(
    text: string,
    speakerRole: 'anchor' | 'reporter' | 'guest',
    onEnd?: () => void
  ): void {
    if (!this.speechSynthEnabled || this.isMuted || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.volume = this.volume;

      // Adjust pitch/rate depending on speaker role
      if (speakerRole === 'anchor') {
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
      } else if (speakerRole === 'reporter') {
        utterance.rate = 1.1;
        utterance.pitch = 1.05;
      } else {
        utterance.rate = 0.98;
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
   * Custom Audio File Playback
   */
  public loadCustomAudioFile(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      this.stopCustomAudio();

      const url = URL.createObjectURL(file);
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      this.audioElement = audio;

      audio.onloadedmetadata = () => {
        try {
          const ctx = this.getAudioContext();
          this.audioSourceNode = ctx.createMediaElementSource(audio);
          if (this.analyser) {
            this.audioSourceNode.connect(this.analyser);
          }
          resolve(audio.duration || 120);
        } catch {
          resolve(audio.duration || 120);
        }
      };

      audio.onerror = (err) => {
        reject(err);
      };
    });
  }

  public playCustomAudio(): void {
    if (this.audioElement) {
      this.getAudioContext();
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
      void this.audioElement.play().catch(() => {});
    }
  }

  public pauseCustomAudio(): void {
    if (this.audioElement) {
      this.audioElement.pause();
    }
  }

  public seekCustomAudio(seconds: number): void {
    if (this.audioElement) {
      this.audioElement.currentTime = seconds;
    }
  }

  public stopCustomAudio(): void {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
      this.audioElement = null;
    }
    if (this.audioSourceNode) {
      try {
        this.audioSourceNode.disconnect();
      } catch {
        // Ignored
      }
      this.audioSourceNode = null;
    }
  }

  /**
   * Microphone Capture for MIC-01
   */
  public async startMicrophone(): Promise<MediaStream> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.micStream = stream;

    const ctx = this.getAudioContext();
    this.micSource = ctx.createMediaStreamSource(stream);
    if (this.analyser) {
      this.micSource.connect(this.analyser);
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
        this.isMuted ? 0 : this.volume * 0.15,
        this.audioCtx.currentTime
      );
    }
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopSpeech();
    }
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(
        muted ? 0 : this.volume * 0.15,
        this.audioCtx.currentTime
      );
    }
    if (this.audioElement) {
      this.audioElement.volume = muted ? 0 : this.volume;
    }
  }

  public cleanup(): void {
    this.stopSpeech();
    this.stopAmbientTone();
    this.stopCustomAudio();
    this.stopMicrophone();
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      void this.audioCtx.close().catch(() => {});
    }
  }
}

// Global shared singleton for the application
export const broadcastAudioEngine = new BroadcastAudioEngine();
