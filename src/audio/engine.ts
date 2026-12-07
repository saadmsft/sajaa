import {
  AMBIENT_LAYERS,
  type ActivityProfile,
  type AmbientLayerDef,
  type AmbientLayerId,
  type ChordProgression,
  type MentalState,
  type ModRateOverride,
  type NeuralLevel,
  PROGRESSIONS,
  type SoundscapeId,
  type StochasticNoiseType,
  TRACK_NAMES,
  getNeuralLevelConfig,
} from "./catalog";

export type LayerLoadStatus = "idle" | "loading" | "stock" | "synth";

export interface EngineConfig {
  state: MentalState;
  activity: ActivityProfile;
  soundscape: SoundscapeId;
  neuralLevel: NeuralLevel;
  modRateOverride: ModRateOverride;
  effectiveModHz: number; // Computed live (accounts for overrides & sleep descent)
  bandLimitedAM: boolean; // Woods et al. 2024: confine AM strictly to 200Hz–1kHz
  salienceReduction: boolean; // US Patent 10,653,857: attenuate 2.4kHz speech salience
  hrvSwellEnabled: boolean; // Bernardi et al. (2009) Circulation: 0.10 Hz (10s) phrase swell
  slowWavePulsesEnabled: boolean; // Ngo et al. (2013) Neuron: 50ms pink-noise doublets @ 0.85 Hz
  stochasticNoiseType: StochasticNoiseType; // Nigg et al. (2024) JAACAP: Pink/White SR bed
  stochasticNoiseLevel: number; // 0..1
  binauralEnabled: boolean;
  spatialEnabled: boolean;
  recitationLevel: number; // 0..1 (e.g. 0.42 dimmed in Full Relaxation, 1.0 in Pure Recitation)
  relaxWaveLevel: number; // 0..1 warm theta/delta entrainment carrier bed in Surah Full Relaxation
  warmth: number; // 0..100
  volume: number; // 0..1
  muted: boolean;
  ambientLevels: Record<AmbientLayerId, number>; // 0..1 each
  variationSeed: number;
}

export interface TrackMeta {
  title: string;
  keyName: string;
  bpm: number;
  variationNumber: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createReverbImpulse(
  ctx: AudioContext,
  durationSec = 3.2,
  decay = 2.6
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay) * Math.min(1, i / (sampleRate * 0.025));
      const white = Math.random() * 2 - 1;
      lp = lp * 0.62 + white * 0.38;
      data[i] = lp * env * 0.45;
    }
  }
  return buffer;
}

function createSeamlessNoiseBuffer(
  ctx: AudioContext,
  type: "rain" | "brown" | "ocean" | "fireplace" | "wind",
  durationSec = 7
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  const fadeSamples = Math.floor(sampleRate * 0.35);

  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    const raw = new Float32Array(length + fadeSamples);

    if (type === "brown" || type === "ocean") {
      let lastOut = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.024 * white) / 1.024;
        raw[i] = lastOut * 3.1;
      }
    } else if (type === "rain" || type === "wind") {
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;
        raw[i] = pink;
      }
      if (type === "rain") {
        const dropCount = 42;
        for (let d = 0; d < dropCount; d++) {
          const start = Math.floor(Math.random() * (length - 4000));
          const freq = 950 + Math.random() * 1400;
          const amp = 0.025 + Math.random() * 0.035;
          for (let k = 0; k < 1800 && start + k < raw.length; k++) {
            const env = Math.exp(-k / 260);
            raw[start + k] +=
              Math.sin((2 * Math.PI * freq * k) / sampleRate) * env * amp;
          }
        }
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.018 * white) / 1.018;
        raw[i] = lastOut * 2.7;
      }
      const crackleCount = 55;
      for (let c = 0; c < crackleCount; c++) {
        const pos = Math.floor(Math.random() * (length - 1200));
        const len = 120 + Math.floor(Math.random() * 380);
        const amp = 0.04 + Math.random() * 0.09;
        for (let k = 0; k < len && pos + k < raw.length; k++) {
          const env = Math.exp(-k / 45);
          raw[pos + k] += (Math.random() * 2 - 1) * env * amp;
        }
      }
    }

    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const alpha = i / fadeSamples;
        out[i] = raw[i] * alpha + raw[length + i] * (1 - alpha);
      } else {
        out[i] = raw[i];
      }
    }
  }

  return buffer;
}

// Smooth loop edges of downloaded stock MP3s so looping is 100% click-free
function makeBufferLoopSeamless(ctx: AudioContext, src: AudioBuffer): AudioBuffer {
  const sr = src.sampleRate;
  const fadeSamples = Math.min(Math.floor(sr * 1.2), Math.floor(src.length * 0.15));
  if (fadeSamples < 128 || src.length <= fadeSamples * 2) return src;

  const newLen = src.length - fadeSamples;
  const out = ctx.createBuffer(src.numberOfChannels, newLen, sr);

  for (let ch = 0; ch < src.numberOfChannels; ch++) {
    const inData = src.getChannelData(ch);
    const outData = out.getChannelData(ch);
    for (let i = 0; i < newLen; i++) {
      if (i < fadeSamples) {
        // Equal-power cosine crossfade between start and overlapped tail
        const t = i / fadeSamples;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        outData[i] = inData[i] * fadeIn + inData[newLen + i] * fadeOut;
      } else {
        outData[i] = inData[i];
      }
    }
  }
  return out;
}

export class CadenceAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private config: EngineConfig;

  private masterGain: GainNode | null = null;
  private musicDryGain: GainNode | null = null;
  private musicModBus: GainNode | null = null;

  // Woods et al. (2024) 3-band crossover: 200 Hz – 1 kHz Band-Limited AM vs Broadband comparison
  private bandSplitDryGain: GainNode | null = null;
  private broadbandSendGain: GainNode | null = null;
  private amGateGain: GainNode | null = null;
  private amBroadbandGateGain: GainNode | null = null;
  private amLfoOsc: OscillatorNode | null = null;
  private amLfoDepthGain: GainNode | null = null;
  private amBroadbandLfoDepthGain: GainNode | null = null;

  // Salience reduction, HRV 0.1 Hz swell & tone shaping
  private salienceDipFilter: BiquadFilterNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private hrvSwellGain: GainNode | null = null;
  private hrvLfoDepthGain: GainNode | null = null;
  private ambientHrvBus: GainNode | null = null;
  private ambientHrvDepthGain: GainNode | null = null;
  private spatialLfoGain: GainNode | null = null;
  private reverbConvolver: ConvolverNode | null = null;
  private reverbWetGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  // Nigg et al. (2024) JAACAP Stochastic Resonance calibrated noise beds
  private stochasticPinkGain: GainNode | null = null;
  private stochasticWhiteGain: GainNode | null = null;

  // Ngo et al. (2013) Neuron 50 ms 1/f pink-noise slow-oscillation doublet generator
  private slowWaveBurstBuffer: AudioBuffer | null = null;
  private slowWaveDest: AudioNode | null = null;
  private nextSlowWaveTime = 0;

  // Surah Ar-Rahman pure streaming recitation player + warm dimmed filter
  private recitationAudio: HTMLAudioElement | null = null;
  private recitationGain: GainNode | null = null;
  private recitationDimFilter: BiquadFilterNode | null = null;
  private recitationDirectOutput = false;
  private recitationLoop = true;

  // Dedicated non-melodic warm Relaxation Wave drone (2–8 Hz Theta/Delta AM + Binaural)
  private relaxDroneBus: GainNode | null = null;
  private relaxDroneAmGate: GainNode | null = null;
  private relaxDroneLfoDepth: GainNode | null = null;
  private relaxDroneLfoOsc: OscillatorNode | null = null;

  private binauralGain: GainNode | null = null;
  private binauralOscL: OscillatorNode | null = null;
  private binauralOscR: OscillatorNode | null = null;

  // Lazy-loaded stock landscape recordings + procedural offline fallbacks
  private ambientGains: Partial<Record<AmbientLayerId, GainNode>> = {};
  private ambientSources: Partial<Record<AmbientLayerId, AudioBufferSourceNode>> = {};
  private ambientBuffers: Partial<Record<AmbientLayerId, AudioBuffer>> = {};
  private ambientStatus: Partial<Record<AmbientLayerId, LayerLoadStatus>> = {};
  private onLayerStatusChange?: (id: AmbientLayerId, status: LayerLoadStatus) => void;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private activeOscillators = new Set<AudioScheduledSourceNode>();

  private engineStartTime = 0;
  private fadeOutMultiplier = 1;

  constructor(
    initialConfig: EngineConfig,
    onLayerStatusChange?: (id: AmbientLayerId, status: LayerLoadStatus) => void
  ) {
    this.config = { ...initialConfig };
    this.onLayerStatusChange = onLayerStatusChange;
  }

  public getTrackMeta(): TrackMeta {
    const names = TRACK_NAMES[this.config.state];
    const progs = PROGRESSIONS[this.config.state];
    const seed = Math.abs(this.config.variationSeed);
    const title = names[seed % names.length];
    const prog = progs[seed % progs.length];
    return {
      title,
      keyName: prog.keyName,
      bpm: this.config.activity.bpm,
      variationNumber: (seed % 12) + 1,
    };
  }

  private getCurrentProgression(): ChordProgression {
    const progs = PROGRESSIONS[this.config.state];
    return progs[Math.abs(this.config.variationSeed) % progs.length];
  }

  private initGraph() {
    if (this.ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.engineStartTime = ctx.currentTime;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.84;

    compressor.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    this.masterGain = masterGain;
    this.analyser = analyser;

    const musicDryGain = ctx.createGain();
    musicDryGain.gain.value = 0.92;

    const musicModBus = ctx.createGain();
    musicModBus.gain.value = 0.95;

    // ------------------------------------------------------------------
    // Woods et al. (2024) Communications Biology (Exp. 4) + US Pat 11,957,467
    // 3-Band Frequency Crossover: confine AM modulation strictly to 200 Hz – 1 kHz
    // so upper harmonics remain smooth (low salience) and EQ stays identical.
    // ------------------------------------------------------------------
    const bandSplitDryGain = ctx.createGain();
    bandSplitDryGain.gain.value = this.config.bandLimitedAM ? 1 : 0;

    // Sub-Bass unmodulated band (< 200 Hz)
    const lowLP1 = ctx.createBiquadFilter();
    lowLP1.type = "lowpass";
    lowLP1.frequency.value = 200;
    lowLP1.Q.value = 0.707;
    const lowLP2 = ctx.createBiquadFilter();
    lowLP2.type = "lowpass";
    lowLP2.frequency.value = 200;
    lowLP2.Q.value = 0.707;

    // Entrainment modulated band (200 Hz – 1,000 Hz)
    const midHP = ctx.createBiquadFilter();
    midHP.type = "highpass";
    midHP.frequency.value = 200;
    midHP.Q.value = 0.707;
    const midLP = ctx.createBiquadFilter();
    midLP.type = "lowpass";
    midLP.frequency.value = 1000;
    midLP.Q.value = 0.707;

    // Highs/Air unmodulated band (> 1,000 Hz)
    const highHP1 = ctx.createBiquadFilter();
    highHP1.type = "highpass";
    highHP1.frequency.value = 1000;
    highHP1.Q.value = 0.707;
    const highHP2 = ctx.createBiquadFilter();
    highHP2.type = "highpass";
    highHP2.frequency.value = 1000;
    highHP2.Q.value = 0.707;

    // Optional Broadband AM send (for A/B comparison against 200Hz–1kHz band-limited)
    const broadbandSendGain = ctx.createGain();
    broadbandSendGain.gain.value = this.config.bandLimitedAM ? 0 : 1;

    const amGateGain = ctx.createGain();
    amGateGain.gain.value = 0.83;

    const amBroadbandGateGain = ctx.createGain();
    amBroadbandGateGain.gain.value = 0.83;

    // US Patent 11,957,467: 0°-phase cosine-aligned sculpted modulating waveshape
    // cos(2πft) + 0.16*cos(4πft) puts peaks on exact beat-grid downbeats
    const real = new Float32Array([0, 1.0, 0.16]);
    const imag = new Float32Array([0, 0, 0]);
    const sculptedCosWave = ctx.createPeriodicWave(real, imag, {
      disableNormalization: false,
    });

    const amLfoOsc = ctx.createOscillator();
    amLfoOsc.setPeriodicWave(sculptedCosWave);
    amLfoOsc.frequency.value = Math.max(0.5, this.config.effectiveModHz);

    const amLfoDepthGain = ctx.createGain();
    amLfoDepthGain.gain.value = 0.17;
    const amBroadbandLfoDepthGain = ctx.createGain();
    amBroadbandLfoDepthGain.gain.value = 0.17;

    amLfoOsc.connect(amLfoDepthGain);
    amLfoDepthGain.connect(amGateGain.gain);
    amLfoOsc.connect(amBroadbandLfoDepthGain);
    amBroadbandLfoDepthGain.connect(amBroadbandGateGain.gain);
    amLfoOsc.start(ctx.currentTime);

    // Salience Reduction Filter (Kayser et al., 2005; US Pat 10,653,857):
    // Gently attenuates 2.4 kHz human vocal/speech-salience presence band
    const salienceDipFilter = ctx.createBiquadFilter();
    salienceDipFilter.type = "peaking";
    salienceDipFilter.frequency.value = 2400;
    salienceDipFilter.Q.value = 1.1;
    salienceDipFilter.gain.value = this.config.salienceReduction ? -4.0 : 0;

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = "lowpass";
    warmthFilter.Q.value = 0.65;
    warmthFilter.frequency.value = this.computeCutoffHz();

    const spatialPanner = ctx.createStereoPanner();
    spatialPanner.pan.value = 0;

    const spatialLfoOsc = ctx.createOscillator();
    spatialLfoOsc.type = "sine";
    spatialLfoOsc.frequency.value = 0.065;

    const spatialLfoGain = ctx.createGain();
    spatialLfoGain.gain.value = this.config.spatialEnabled ? 0.26 : 0;

    spatialLfoOsc.connect(spatialLfoGain);
    spatialLfoGain.connect(spatialPanner.pan);
    spatialLfoOsc.start();

    const reverbConvolver = ctx.createConvolver();
    reverbConvolver.buffer = createReverbImpulse(ctx, 3.3, 2.5);

    const reverbWetGain = ctx.createGain();
    reverbWetGain.gain.value = 0.34;

    const delayNode = ctx.createDelay(1.5);
    delayNode.delayTime.value = 0.375;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1800;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.16;

    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(delayWet);

    // Wire 3-Band Crossover Path (Woods et al. 2024: AM confined to 200Hz–1kHz)
    musicModBus.connect(bandSplitDryGain);
    bandSplitDryGain.connect(lowLP1);
    lowLP1.connect(lowLP2);
    lowLP2.connect(salienceDipFilter);

    bandSplitDryGain.connect(midHP);
    midHP.connect(midLP);
    midLP.connect(amGateGain);
    amGateGain.connect(salienceDipFilter);

    bandSplitDryGain.connect(highHP1);
    highHP1.connect(highHP2);
    highHP2.connect(salienceDipFilter);

    // Wire Optional Broadband AM Path
    musicModBus.connect(broadbandSendGain);
    broadbandSendGain.connect(amBroadbandGateGain);
    amBroadbandGateGain.connect(salienceDipFilter);

    // Sub-bass anchor straight into salience & warmth filter
    musicDryGain.connect(salienceDipFilter);

    salienceDipFilter.connect(warmthFilter);

    // Bernardi et al. (2009) Circulation: 0.10 Hz (10s period / 6 cycles/min)
    // cardiovascular/HRV phrase swell modulator
    const hrvSwellGain = ctx.createGain();
    hrvSwellGain.gain.value = 1.0;

    const hrvLfoOsc = ctx.createOscillator();
    hrvLfoOsc.type = "sine";
    hrvLfoOsc.frequency.value = 0.1;

    const hrvLfoDepthGain = ctx.createGain();
    hrvLfoDepthGain.gain.value = 0;

    hrvLfoOsc.connect(hrvLfoDepthGain);
    hrvLfoDepthGain.connect(hrvSwellGain.gain);

    // Dedicated 0.10 Hz breathing bus for nature beds during Surah Ar-Rahman Full Relaxation
    // (leaves the Quran recitation itself 100% pure and steady)
    const ambientHrvBus = ctx.createGain();
    ambientHrvBus.gain.value = 1.0;
    const ambientHrvDepthGain = ctx.createGain();
    ambientHrvDepthGain.gain.value = 0;
    hrvLfoOsc.connect(ambientHrvDepthGain);
    ambientHrvDepthGain.connect(ambientHrvBus.gain);
    ambientHrvBus.connect(compressor);

    hrvLfoOsc.start();
    this.ambientHrvBus = ambientHrvBus;
    this.ambientHrvDepthGain = ambientHrvDepthGain;

    warmthFilter.connect(hrvSwellGain);

    hrvSwellGain.connect(spatialPanner);
    spatialPanner.connect(compressor);

    hrvSwellGain.connect(reverbConvolver);
    reverbConvolver.connect(reverbWetGain);
    reverbWetGain.connect(compressor);

    hrvSwellGain.connect(delayNode);
    delayWet.connect(compressor);

    this.musicDryGain = musicDryGain;
    this.musicModBus = musicModBus;
    this.bandSplitDryGain = bandSplitDryGain;
    this.broadbandSendGain = broadbandSendGain;
    this.amGateGain = amGateGain;
    this.amBroadbandGateGain = amBroadbandGateGain;
    this.amLfoOsc = amLfoOsc;
    this.amLfoDepthGain = amLfoDepthGain;
    this.amBroadbandLfoDepthGain = amBroadbandLfoDepthGain;
    this.salienceDipFilter = salienceDipFilter;
    this.warmthFilter = warmthFilter;
    this.hrvSwellGain = hrvSwellGain;
    this.hrvLfoDepthGain = hrvLfoDepthGain;
    this.spatialLfoGain = spatialLfoGain;
    this.reverbConvolver = reverbConvolver;
    this.reverbWetGain = reverbWetGain;
    this.delayNode = delayNode;
    this.delayFeedback = delayFeedback;
    this.delayWet = delayWet;

    // Nigg et al. (2024) JAACAP Stochastic Resonance (Pink 1/f & White) beds
    const srPinkBuf = createSeamlessNoiseBuffer(ctx, "wind", 6);
    const srPinkSrc = ctx.createBufferSource();
    srPinkSrc.buffer = srPinkBuf;
    srPinkSrc.loop = true;
    const srPinkLp = ctx.createBiquadFilter();
    srPinkLp.type = "lowpass";
    srPinkLp.frequency.value = 4200;
    const srPinkGain = ctx.createGain();
    srPinkGain.gain.value = 0.0001;
    srPinkSrc.connect(srPinkLp);
    srPinkLp.connect(srPinkGain);
    srPinkGain.connect(compressor);
    srPinkSrc.start();
    this.stochasticPinkGain = srPinkGain;

    const whiteLen = Math.floor(ctx.sampleRate * 5);
    const srWhiteBuf = ctx.createBuffer(2, whiteLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = srWhiteBuf.getChannelData(ch);
      for (let i = 0; i < whiteLen; i++) d[i] = (Math.random() * 2 - 1) * 0.28;
    }
    const srWhiteSrc = ctx.createBufferSource();
    srWhiteSrc.buffer = srWhiteBuf;
    srWhiteSrc.loop = true;
    const srWhiteLp = ctx.createBiquadFilter();
    srWhiteLp.type = "lowpass";
    srWhiteLp.frequency.value = 5600;
    const srWhiteGain = ctx.createGain();
    srWhiteGain.gain.value = 0.0001;
    srWhiteSrc.connect(srWhiteLp);
    srWhiteLp.connect(srWhiteGain);
    srWhiteGain.connect(compressor);
    srWhiteSrc.start();
    this.stochasticWhiteGain = srWhiteGain;

    // Ngo et al. (2013) Neuron: 50 ms 1/f pink-noise burst with 5 ms cosine rise/fall
    const burstLen = Math.floor(ctx.sampleRate * 0.05);
    const rampLen = Math.floor(ctx.sampleRate * 0.005);
    const burstBuf = ctx.createBuffer(2, burstLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const out = burstBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < burstLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        let env = 1;
        if (i < rampLen) {
          env = 0.5 - 0.5 * Math.cos((i / rampLen) * Math.PI);
        } else if (i > burstLen - rampLen) {
          env = 0.5 - 0.5 * Math.cos(((burstLen - i) / rampLen) * Math.PI);
        }
        out[i] = (b0 + b1 + b2 + w * 0.04) * env * 1.4;
      }
    }
    const slowWaveLp = ctx.createBiquadFilter();
    slowWaveLp.type = "lowpass";
    slowWaveLp.frequency.value = 1100;
    slowWaveLp.connect(compressor);
    this.slowWaveBurstBuffer = burstBuf;
    this.slowWaveDest = slowWaveLp;

    const binauralMerger = ctx.createChannelMerger(2);
    const binauralFilter = ctx.createBiquadFilter();
    binauralFilter.type = "lowpass";
    binauralFilter.frequency.value = 340;
    const binauralGain = ctx.createGain();
    binauralGain.gain.value = 0.0001;

    const binauralOscL = ctx.createOscillator();
    const binauralOscR = ctx.createOscillator();
    binauralOscL.type = "sine";
    binauralOscR.type = "sine";

    const baseCarrier = this.getBinauralCarrierHz();
    const beatHz = Math.max(1, this.config.effectiveModHz || this.config.activity.modHz);
    binauralOscL.frequency.value = baseCarrier;
    binauralOscR.frequency.value = baseCarrier + beatHz;

    binauralOscL.connect(binauralMerger, 0, 0);
    binauralOscR.connect(binauralMerger, 0, 1);
    binauralMerger.connect(binauralFilter);
    binauralFilter.connect(binauralGain);
    binauralGain.connect(compressor);

    binauralOscL.start();
    binauralOscR.start();

    this.binauralGain = binauralGain;
    this.binauralOscL = binauralOscL;
    this.binauralOscR = binauralOscR;

    // Dedicated warm non-melodic Theta/Delta Relaxation Wave Carrier (2–8 Hz)
    // Open-fifth pure harmonic bed (136.1 Hz Om/C#, 204.15 Hz fifth, 272.2 Hz octave)
    // modulated cleanly at the exact chosen relaxation rate (default 4.0 Hz Theta)
    const relaxDroneBus = ctx.createGain();
    relaxDroneBus.gain.value = 0.0001;

    const relaxDroneAmGate = ctx.createGain();
    relaxDroneAmGate.gain.value = 0.72;

    const relaxDroneLfoOsc = ctx.createOscillator();
    relaxDroneLfoOsc.type = "sine";
    relaxDroneLfoOsc.frequency.value = 4.0;

    const relaxDroneLfoDepth = ctx.createGain();
    relaxDroneLfoDepth.gain.value = 0.28;

    relaxDroneLfoOsc.connect(relaxDroneLfoDepth);
    relaxDroneLfoDepth.connect(relaxDroneAmGate.gain);
    relaxDroneLfoOsc.start();

    const relaxLp = ctx.createBiquadFilter();
    relaxLp.type = "lowpass";
    relaxLp.frequency.value = 520;
    relaxLp.Q.value = 0.7;

    const droneVoices: [number, OscillatorType, number][] = [
      [136.1, "sine", 0.22],
      [204.15, "sine", 0.13],
      [272.2, "triangle", 0.06],
      [68.05, "sine", 0.14], // warm sub anchor
    ];
    for (const [freq, type, gainVal] of droneVoices) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const vg = ctx.createGain();
      vg.gain.value = gainVal;
      osc.connect(vg);
      vg.connect(relaxLp);
      osc.start();
    }

    relaxLp.connect(relaxDroneAmGate);
    relaxDroneAmGate.connect(relaxDroneBus);
    relaxDroneBus.connect(reverbConvolver);
    relaxDroneBus.connect(compressor);

    this.relaxDroneBus = relaxDroneBus;
    this.relaxDroneAmGate = relaxDroneAmGate;
    this.relaxDroneLfoDepth = relaxDroneLfoDepth;
    this.relaxDroneLfoOsc = relaxDroneLfoOsc;

    this.initAmbientGainNodes(ctx, this.ambientHrvBus ?? compressor);
    this.applyParameters(true);
  }

  private initAmbientGainNodes(ctx: AudioContext, destination: AudioNode) {
    for (const def of AMBIENT_LAYERS) {
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.connect(destination);
      this.ambientGains[def.id] = gain;
      this.ambientStatus[def.id] = def.stockUrl ? "idle" : "synth";
    }
  }

  private setLayerStatus(id: AmbientLayerId, status: LayerLoadStatus) {
    this.ambientStatus[id] = status;
    this.onLayerStatusChange?.(id, status);
  }

  private ensureAmbientLayerLoaded(def: AmbientLayerDef) {
    if (!this.ctx || !this.ambientGains[def.id]) return;
    if (this.ambientSources[def.id]) return;

    const currentStatus = this.ambientStatus[def.id];
    if (currentStatus === "loading") return;

    // Pure synthesized layer (e.g., Warm Brown Noise)
    if (!def.stockUrl) {
      this.startFallbackAmbientLayer(def);
      return;
    }

    // If cached from earlier load, start immediately
    const cached = this.ambientBuffers[def.id];
    if (cached) {
      this.startBufferLoopForLayer(def.id, cached);
      this.setLayerStatus(def.id, "stock");
      return;
    }

    // Lazy-fetch verified stock recording with seamless loop crossfading + offline synth fallback
    this.setLayerStatus(def.id, "loading");
    const ctx = this.ctx;
    fetch(def.stockUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        if (!this.ctx || this.ctx !== ctx) return;
        const seamless = makeBufferLoopSeamless(ctx, decoded);
        this.ambientBuffers[def.id] = seamless;
        this.startBufferLoopForLayer(def.id, seamless);
        this.setLayerStatus(def.id, "stock");
      })
      .catch(() => {
        if (!this.ctx || this.ctx !== ctx) return;
        this.startFallbackAmbientLayer(def);
      });
  }

  private startBufferLoopForLayer(id: AmbientLayerId, buffer: AudioBuffer) {
    if (!this.ctx || !this.ambientGains[id]) return;
    if (this.ambientSources[id]) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(this.ambientGains[id]!);
    src.start();
    this.ambientSources[id] = src;
  }

  private startFallbackAmbientLayer(def: AmbientLayerDef) {
    if (!this.ctx || !this.ambientGains[def.id] || this.ambientSources[def.id]) {
      return;
    }
    const ctx = this.ctx;
    const dest = this.ambientGains[def.id]!;
    const buffer = createSeamlessNoiseBuffer(ctx, def.fallbackSynth, 7);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    if (def.fallbackSynth === "rain") {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 260;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3800;
      source.connect(hp);
      hp.connect(lp);
      lp.connect(dest);
    } else if (def.fallbackSynth === "brown") {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 340;
      source.connect(lp);
      lp.connect(dest);
    } else if (def.fallbackSynth === "ocean") {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      lp.Q.value = 0.8;
      const surfGain = ctx.createGain();
      surfGain.gain.value = 0.65;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.11;
      const lfoAmp = ctx.createGain();
      lfoAmp.gain.value = 0.34;
      lfo.connect(lfoAmp);
      lfoAmp.connect(surfGain.gain);
      lfo.start();
      source.connect(lp);
      lp.connect(surfGain);
      surfGain.connect(dest);
    } else if (def.fallbackSynth === "wind") {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 560;
      bp.Q.value = 1.2;
      source.connect(bp);
      bp.connect(dest);
    } else {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1800;
      source.connect(lp);
      lp.connect(dest);
    }

    source.start();
    this.ambientSources[def.id] = source;
    this.setLayerStatus(def.id, "synth");
  }

  private getBinauralCarrierHz(): number {
    if (this.config.state === "focus") return 156;
    if (this.config.state === "relax") return 132;
    return 96;
  }

  private computeCutoffHz(): number {
    const w = Math.max(0, Math.min(100, this.config.warmth)) / 100;
    const maxFreq =
      this.config.state === "focus"
        ? 4400
        : this.config.state === "relax"
          ? 2800
          : 1350;
    const minFreq = this.config.state === "sleep" ? 290 : 520;
    return minFreq * Math.pow(maxFreq / minFreq, 1 - w);
  }

  public async start() {
    this.initGraph();
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    this.fadeOutMultiplier = 1;
    this.isPlaying = true;
    const now = this.ctx.currentTime;
    const targetVol = this.config.muted
      ? 0.0001
      : Math.max(0.0001, this.config.volume);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetVol, now, 0.28);

    this.applyParameters(false);

    if (this.config.state === "rahman") {
      this.ensureRecitationLoaded();
      this.startRecitationPlayback();
    }

    if (this.schedulerTimer === null) {
      this.nextStepTime = now + 0.06;
      this.schedulerTimer = window.setInterval(() => this.scheduleLoop(), 65);
    }
  }

  private getSurahAudioUrls(): [string, string] {
    const prefix =
      typeof document !== "undefined"
        ? document.documentElement.getAttribute("data-asset-prefix") ?? "./"
        : "./";
    const localUrl = `${prefix}audio/surah-ar-rahman.mp3`;
    const cdnFallback = "https://saadmsft.github.io/sajaa/audio/surah-ar-rahman.mp3";
    return [localUrl, cdnFallback];
  }

  private ensureRecitationLoaded() {
    if (this.recitationAudio || !this.ctx || !this.masterGain) return;
    const [primaryUrl, fallbackUrl] = this.getSurahAudioUrls();
    const audio = new Audio();
    const isFileProtocol =
      typeof window !== "undefined" && window.location.protocol === "file:";

    if (!isFileProtocol) {
      audio.crossOrigin = "anonymous";
    }
    audio.preload = "auto";
    audio.loop = this.recitationLoop;
    audio.src = primaryUrl;

    let triedFallback = false;
    audio.addEventListener("error", () => {
      if (!triedFallback && audio.src !== fallbackUrl) {
        triedFallback = true;
        audio.src = fallbackUrl;
        audio.load();
        if (this.isPlaying && this.config.state === "rahman") {
          void audio.play().catch(() => {});
        }
      }
    });

    if (!isFileProtocol) {
      try {
        const srcNode = this.ctx.createMediaElementSource(audio);
        const dimFilter = this.ctx.createBiquadFilter();
        dimFilter.type = "lowpass";
        dimFilter.frequency.value = 16000;
        dimFilter.Q.value = 0.5;
        const rGain = this.ctx.createGain();
        rGain.gain.value = 1.0;
        srcNode.connect(dimFilter);
        dimFilter.connect(rGain);
        rGain.connect(this.masterGain);
        this.recitationDimFilter = dimFilter;
        this.recitationGain = rGain;
        this.recitationDirectOutput = false;
      } catch {
        this.recitationDirectOutput = true;
      }
    } else {
      this.recitationDirectOutput = true;
    }

    this.recitationAudio = audio;
  }

  private startRecitationPlayback() {
    if (!this.recitationAudio) return;
    this.recitationAudio.loop = this.recitationLoop;
    if (this.recitationDirectOutput) {
      const rLvl = Math.max(0, Math.min(1, this.config.recitationLevel));
      this.recitationAudio.volume = this.config.muted
        ? 0
        : Math.max(
            0,
            Math.min(1, this.config.volume * rLvl * this.fadeOutMultiplier)
          );
    }
    void this.recitationAudio.play().catch(() => {});
  }

  public getRecitationProgress(): {
    currentTime: number;
    duration: number;
    ready: boolean;
  } {
    const a = this.recitationAudio;
    if (!a) return { currentTime: 0, duration: 866, ready: false };
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 866;
    return {
      currentTime: Number.isFinite(a.currentTime) ? a.currentTime : 0,
      duration: dur,
      ready: a.readyState >= 1,
    };
  }

  public seekRecitation(seconds: number) {
    if (!this.recitationAudio) return;
    const dur =
      Number.isFinite(this.recitationAudio.duration) &&
      this.recitationAudio.duration > 0
        ? this.recitationAudio.duration
        : 866;
    this.recitationAudio.currentTime = Math.max(0, Math.min(dur, seconds));
  }

  public setRecitationLoop(loop: boolean) {
    this.recitationLoop = loop;
    if (this.recitationAudio) {
      this.recitationAudio.loop = loop;
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.recitationAudio && !this.recitationAudio.paused) {
      this.recitationAudio.pause();
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
  }

  public updateConfig(next: EngineConfig, triggerCrossfade = false) {
    const prevState = this.config.state;
    const prevSoundscape = this.config.soundscape;
    const prevSeed = this.config.variationSeed;

    this.config = { ...next };

    if (!this.ctx) return;

    if (
      triggerCrossfade &&
      this.isPlaying &&
      (prevState !== next.state ||
        prevSoundscape !== next.soundscape ||
        prevSeed !== next.variationSeed)
    ) {
      const now = this.ctx.currentTime;
      if (this.musicModBus) {
        this.musicModBus.gain.cancelScheduledValues(now);
        this.musicModBus.gain.setTargetAtTime(0.35, now, 0.08);
        this.musicModBus.gain.setTargetAtTime(0.95, now + 0.22, 0.35);
      }
      this.currentStep = Math.floor(this.currentStep / 16) * 16;
    }

    this.applyParameters(false);
  }

  public setFadeMultiplier(multiplier: number) {
    this.fadeOutMultiplier = Math.max(0, Math.min(1, multiplier));
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const target = this.config.muted
      ? 0.0001
      : Math.max(0.0001, this.config.volume * this.fadeOutMultiplier);
    this.masterGain.gain.setTargetAtTime(target, now, 0.15);
    if (this.recitationAudio && this.recitationDirectOutput) {
      const rLvl = Math.max(0, Math.min(1, this.config.recitationLevel));
      this.recitationAudio.volume = this.config.muted
        ? 0
        : Math.max(
            0,
            Math.min(1, this.config.volume * rLvl * this.fadeOutMultiplier)
          );
    }
  }

  public playTransitionChime(kind: "break" | "focus" | "wake" = "break") {
    this.initGraph();
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.02;

    const notes =
      kind === "wake"
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === "focus"
          ? [440, 554.37, 659.25]
          : [528, 396];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscOver = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      oscOver.type = "triangle";
      const t0 = now + idx * 0.22;
      osc.frequency.setValueAtTime(freq, t0);
      oscOver.frequency.setValueAtTime(freq * 2.003, t0);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.8);

      const overGain = ctx.createGain();
      overGain.gain.value = 0.14;

      osc.connect(g);
      oscOver.connect(overGain);
      overGain.connect(g);
      if (this.reverbConvolver) {
        g.connect(this.reverbConvolver);
      }
      g.connect(this.masterGain!);

      osc.start(t0);
      oscOver.start(t0);
      osc.stop(t0 + 2.9);
      oscOver.stop(t0 + 2.9);
    });
  }

  private applyParameters(immediate: boolean) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const tc = immediate ? 0.01 : 0.22;

    if (this.masterGain && this.isPlaying) {
      const targetVol = this.config.muted
        ? 0.0001
        : Math.max(0.0001, this.config.volume * this.fadeOutMultiplier);
      this.masterGain.gain.setTargetAtTime(targetVol, now, 0.08);
    }

    const isRahman = this.config.state === "rahman";
    const isRahmanWaveActive =
      isRahman &&
      this.config.effectiveModHz > 0.05 &&
      this.config.relaxWaveLevel > 0.01;

    // Handle pure Surah Ar-Rahman recitation bus vs generative music bus cleanly
    if (this.musicDryGain && this.musicModBus) {
      this.musicDryGain.gain.setTargetAtTime(isRahman ? 0.0001 : 0.92, now, 0.18);
      this.musicModBus.gain.setTargetAtTime(isRahman ? 0.0001 : 0.95, now, 0.18);
    }

    if (isRahman) {
      this.ensureRecitationLoaded();
      const rLvl = Math.max(0, Math.min(1, this.config.recitationLevel));
      // Perceptual dimming curve so 40% feels softly distant & pillowy
      const shapedRecitation = Math.max(0.0001, Math.pow(rLvl, 1.35));
      if (this.recitationGain) {
        this.recitationGain.gain.setTargetAtTime(shapedRecitation, now, 0.2);
      }
      // Subtle warm low-pass softening when dimmed (< 70%) so Surah sits gently behind waves
      if (this.recitationDimFilter) {
        const dimCutoff =
          rLvl < 0.72 ? 2400 + (rLvl / 0.72) * 5600 : 16500;
        this.recitationDimFilter.frequency.setTargetAtTime(dimCutoff, now, 0.25);
      }
      if (this.recitationAudio && this.recitationDirectOutput) {
        this.recitationAudio.volume = this.config.muted
          ? 0
          : Math.max(
              0,
              Math.min(1, this.config.volume * shapedRecitation * this.fadeOutMultiplier)
            );
      }
      if (this.isPlaying && this.recitationAudio?.paused) {
        this.startRecitationPlayback();
      }
    } else {
      if (this.recitationGain) {
        this.recitationGain.gain.setTargetAtTime(0.0001, now, 0.16);
      }
      if (this.recitationAudio && !this.recitationAudio.paused) {
        this.recitationAudio.pause();
      }
    }

    // Dedicated warm 2–8 Hz Theta/Delta Relaxation Wave Carrier for Surah Ar-Rahman Full Relaxation
    const neuralCfgForDrone = getNeuralLevelConfig(this.config.neuralLevel);
    if (
      this.relaxDroneBus &&
      this.relaxDroneAmGate &&
      this.relaxDroneLfoDepth &&
      this.relaxDroneLfoOsc
    ) {
      if (isRahmanWaveActive) {
        const waveLvl = Math.max(0, Math.min(1, this.config.relaxWaveLevel));
        const droneAmp = waveLvl * waveLvl * 0.78;
        const halfAm = Math.min(0.46, neuralCfgForDrone.amDepth * 0.88);
        this.relaxDroneLfoOsc.frequency.setTargetAtTime(
          this.config.effectiveModHz,
          now,
          0.25
        );
        this.relaxDroneAmGate.gain.setTargetAtTime(1 - halfAm, now, 0.22);
        this.relaxDroneLfoDepth.gain.setTargetAtTime(halfAm, now, 0.22);
        this.relaxDroneBus.gain.setTargetAtTime(
          Math.max(0.0001, droneAmp),
          now,
          0.28
        );
      } else {
        this.relaxDroneBus.gain.setTargetAtTime(0.0001, now, 0.22);
      }
    }

    const neuralCfg = getNeuralLevelConfig(this.config.neuralLevel);
    const modEnabled = this.config.effectiveModHz > 0.05;
    // Slightly boost band-limited depth since sub-bass (<200Hz) & air (>1kHz) stay unmodulated
    const bandHalfDepth = modEnabled
      ? Math.min(0.49, neuralCfg.amDepth * 0.68)
      : 0;
    const broadHalfDepth = modEnabled ? neuralCfg.amDepth * 0.44 : 0;

    if (
      this.amGateGain &&
      this.amBroadbandGateGain &&
      this.amLfoDepthGain &&
      this.amBroadbandLfoDepthGain &&
      this.amLfoOsc
    ) {
      this.amGateGain.gain.setTargetAtTime(1 - bandHalfDepth, now, tc);
      this.amLfoDepthGain.gain.setTargetAtTime(bandHalfDepth, now, tc);
      this.amBroadbandGateGain.gain.setTargetAtTime(1 - broadHalfDepth, now, tc);
      this.amBroadbandLfoDepthGain.gain.setTargetAtTime(broadHalfDepth, now, tc);
      if (modEnabled) {
        this.amLfoOsc.frequency.setTargetAtTime(
          this.config.effectiveModHz,
          now,
          tc
        );
      }
    }

    if (this.bandSplitDryGain && this.broadbandSendGain) {
      this.bandSplitDryGain.gain.setTargetAtTime(
        this.config.bandLimitedAM ? 1 : 0,
        now,
        0.18
      );
      this.broadbandSendGain.gain.setTargetAtTime(
        this.config.bandLimitedAM ? 0 : 1,
        now,
        0.18
      );
    }

    if (this.salienceDipFilter) {
      this.salienceDipFilter.gain.setTargetAtTime(
        this.config.salienceReduction ? -4.0 : 0,
        now,
        0.18
      );
    }

    if (this.warmthFilter) {
      this.warmthFilter.frequency.setTargetAtTime(this.computeCutoffHz(), now, 0.14);
    }

    if (this.spatialLfoGain) {
      const depth = this.config.spatialEnabled
        ? this.config.state === "sleep"
          ? 0.18
          : 0.28
        : 0;
      this.spatialLfoGain.gain.setTargetAtTime(depth, now, 0.3);
    }

    if (this.reverbWetGain) {
      const wet =
        this.config.soundscape === "ambient"
          ? 0.52
          : this.config.soundscape === "piano"
            ? 0.42
            : this.config.state === "sleep"
              ? 0.56
              : 0.3;
      this.reverbWetGain.gain.setTargetAtTime(wet, now, tc);
    }

    if (this.delayNode && this.delayWet && this.delayFeedback) {
      const beatSec = 60 / this.config.activity.bpm;
      this.delayNode.delayTime.setTargetAtTime(beatSec * 0.75, now, 0.25);
      const dWet =
        this.config.soundscape === "cinematic"
          ? 0.26
          : this.config.soundscape === "organic"
            ? 0.22
            : 0.12;
      this.delayWet.gain.setTargetAtTime(dWet, now, tc);
      this.delayFeedback.gain.setTargetAtTime(
        this.config.state === "sleep" ? 0.34 : 0.26,
        now,
        tc
      );
    }

    if (this.binauralGain && this.binauralOscL && this.binauralOscR) {
      const base = this.getBinauralCarrierHz();
      const beatHz = Math.max(
        1,
        this.config.effectiveModHz || this.config.activity.modHz
      );
      this.binauralOscL.frequency.setTargetAtTime(base, now, tc);
      this.binauralOscR.frequency.setTargetAtTime(base + beatHz, now, tc);
      const bTarget =
        (this.config.binauralEnabled && modEnabled && !isRahman) ||
        (isRahmanWaveActive && this.config.binauralEnabled)
          ? neuralCfg.binauralGain * (isRahmanWaveActive ? 1.15 : 1)
          : 0.0001;
      this.binauralGain.gain.setTargetAtTime(bTarget, now, 0.28);
    }

    // Bernardi et al. (2009) Circulation: 0.1 Hz (10s) HRV acoustic swell
    if (this.hrvSwellGain && this.hrvLfoDepthGain) {
      if (this.config.hrvSwellEnabled && !isRahman) {
        this.hrvSwellGain.gain.setTargetAtTime(0.84, now, 0.35);
        this.hrvLfoDepthGain.gain.setTargetAtTime(0.16, now, 0.35);
      } else {
        this.hrvSwellGain.gain.setTargetAtTime(1.0, now, 0.35);
        this.hrvLfoDepthGain.gain.setTargetAtTime(0, now, 0.35);
      }
    }

    // In Surah Ar-Rahman Full Relaxation, apply the gentle 0.1 Hz breath swell
    // strictly to the nature ambience bus while keeping recitation pure
    if (this.ambientHrvBus && this.ambientHrvDepthGain) {
      if (isRahman && this.config.hrvSwellEnabled) {
        this.ambientHrvBus.gain.setTargetAtTime(0.82, now, 0.4);
        this.ambientHrvDepthGain.gain.setTargetAtTime(0.18, now, 0.4);
      } else {
        this.ambientHrvBus.gain.setTargetAtTime(1.0, now, 0.4);
        this.ambientHrvDepthGain.gain.setTargetAtTime(0, now, 0.4);
      }
    }

    // Nigg et al. (2024) JAACAP Stochastic Resonance calibrated Pink/White noise
    const srLvl = Math.max(0, Math.min(1, this.config.stochasticNoiseLevel));
    const srShaped = srLvl * srLvl * 0.24;
    if (this.stochasticPinkGain) {
      this.stochasticPinkGain.gain.setTargetAtTime(
        this.config.stochasticNoiseType === "pink"
          ? Math.max(0.0001, srShaped)
          : 0.0001,
        now,
        0.18
      );
    }
    if (this.stochasticWhiteGain) {
      this.stochasticWhiteGain.gain.setTargetAtTime(
        this.config.stochasticNoiseType === "white"
          ? Math.max(0.0001, srShaped * 0.72)
          : 0.0001,
        now,
        0.18
      );
    }

    // Update all stock landscape & procedural ambient layers (lazy-fetch when volume > 0)
    for (const def of AMBIENT_LAYERS) {
      const g = this.ambientGains[def.id];
      if (!g) continue;
      const lvl = this.config.ambientLevels[def.id] ?? 0;
      if (lvl > 0.005) {
        this.ensureAmbientLayerLoaded(def);
      }
      const shaped = lvl * lvl * def.gainScale;
      g.gain.setTargetAtTime(Math.max(0.0001, shaped), now, 0.16);
    }
  }

  private triggerSlowWavePinkBurst(time: number) {
    if (!this.ctx || !this.slowWaveBurstBuffer || !this.slowWaveDest) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.slowWaveBurstBuffer;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, time);
    src.connect(g);
    g.connect(this.slowWaveDest);
    this.trackSource(src);
    src.start(time);
  }

  private scheduleLoop() {
    if (!this.ctx || !this.isPlaying) return;
    const lookaheadSec = 0.22;

    while (this.nextStepTime < this.ctx.currentTime + lookaheadSec) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      const stepDuration = 60 / this.config.activity.bpm / 2;
      this.nextStepTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % 64;
    }

    // Ngo et al. (2013) Neuron: paired 50 ms pink-noise doublets @ 0.85 Hz (1.18 s) + 2.5 s pause
    if (this.config.slowWavePulsesEnabled) {
      if (this.nextSlowWaveTime < this.ctx.currentTime) {
        this.nextSlowWaveTime = this.ctx.currentTime + 0.1;
      }
      while (this.nextSlowWaveTime < this.ctx.currentTime + lookaheadSec) {
        const t1 = this.nextSlowWaveTime;
        const t2 = t1 + 1.18; // ~0.85 Hz slow-oscillation up-state interval
        this.triggerSlowWavePinkBurst(t1);
        this.triggerSlowWavePinkBurst(t2);
        this.nextSlowWaveTime = t2 + 2.5; // 2.5 s recovery window per Ngo et al.
      }
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.musicModBus || !this.musicDryGain) return;
    // Never play synthetic chords, drums, or plucks during Quranic recitation
    if (this.config.state === "rahman") return;

    const prog = this.getCurrentProgression();
    const stepDuration = 60 / this.config.activity.bpm / 2;
    const barSteps = 16;
    const chordIdx = Math.floor(step / barSteps) % prog.chords.length;
    const chord = prog.chords[chordIdx];
    const stepInBar = step % barSteps;
    const sc = this.config.soundscape;

    if (stepInBar === 0) {
      const chordDur = stepDuration * barSteps * 1.08;
      this.triggerPadChord(chord, time, chordDur, sc);
      this.triggerSubBass(chord[0], time, chordDur * 0.96, sc);
    }

    if (
      stepInBar === 8 &&
      this.config.state !== "sleep" &&
      (sc === "lofi" || sc === "piano")
    ) {
      const partialChord = chord.slice(1);
      this.triggerKeysStab(partialChord, time, stepDuration * 6.5, sc, 0.68);
    }

    const motifSeed = Math.abs(this.config.variationSeed * 7 + chordIdx * 3);
    if (sc === "cinematic" && this.config.state !== "sleep") {
      if (
        stepInBar % 2 === 0 ||
        (this.config.state === "focus" && stepInBar % 4 === 3)
      ) {
        const arpNote = chord[1 + ((stepInBar + motifSeed) % (chord.length - 1))];
        this.triggerSynthPluck(arpNote + 12, time, stepDuration * 1.9, 0.055);
      }
    } else if (sc === "lofi") {
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
        const noteIdx = (motifSeed + stepInBar) % prog.scale.length;
        const midi = prog.scale[noteIdx];
        this.triggerRhodesNote(midi, time, stepDuration * 4.2, 0.055);
      }
    } else if (sc === "piano") {
      if (
        (this.config.state === "focus" &&
          (stepInBar === 2 ||
            stepInBar === 6 ||
            stepInBar === 10 ||
            stepInBar === 14)) ||
        (this.config.state === "relax" && (stepInBar === 4 || stepInBar === 12)) ||
        (this.config.state === "sleep" && stepInBar === 8)
      ) {
        const noteIdx = (motifSeed + Math.floor(stepInBar / 2)) % prog.scale.length;
        const midi = prog.scale[noteIdx];
        this.triggerFeltPianoNote(
          midi,
          time,
          stepDuration * (this.config.state === "sleep" ? 9 : 4.8),
          this.config.state === "sleep" ? 0.042 : 0.068
        );
      }
    } else if (sc === "organic") {
      if (
        (this.config.state === "focus" &&
          (stepInBar === 0 ||
            stepInBar === 3 ||
            stepInBar === 6 ||
            stepInBar === 10 ||
            stepInBar === 14)) ||
        (this.config.state !== "focus" && (stepInBar === 4 || stepInBar === 11))
      ) {
        const noteIdx = (motifSeed + stepInBar) % prog.scale.length;
        const midi = prog.scale[noteIdx];
        this.triggerKalimbaPluck(
          midi,
          time,
          stepDuration * 3.5,
          this.config.state === "sleep" ? 0.036 : 0.064
        );
      }
    } else if (sc === "ambient") {
      if (stepInBar === 6 && this.config.state !== "sleep") {
        const note = chord[chord.length - 1] + 12;
        this.triggerShimmerTone(note, time, stepDuration * 9, 0.028);
      }
    }

    if (this.config.activity.hasPulseRhythm && this.config.state === "focus") {
      const pulseStrength =
        sc === "lofi" || sc === "cinematic"
          ? 1.0
          : sc === "organic"
            ? 0.65
            : 0.45;
      if (stepInBar % 4 === 0) {
        this.triggerSoftKick(time, 0.14 * pulseStrength);
      }
      if (stepInBar % 2 === 1 && (sc === "lofi" || sc === "cinematic")) {
        this.triggerSoftBrush(time, 0.022 * pulseStrength);
      }
    }
  }

  private triggerSubBass(
    midi: number,
    time: number,
    duration: number,
    sc: SoundscapeId
  ) {
    if (!this.ctx || !this.musicDryGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = sc === "cinematic" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const peak = this.config.state === "sleep" ? 0.13 : 0.16;
    const attack = this.config.state === "sleep" ? 1.8 : 0.45;
    const release = this.config.state === "sleep" ? 2.2 : 0.8;

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + attack);
    g.gain.setValueAtTime(
      peak * 0.86,
      Math.max(time + attack + 0.05, time + duration - release)
    );
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.15);

    osc.connect(g);
    g.connect(this.musicDryGain);

    this.trackSource(osc);
    osc.start(time);
    osc.stop(time + duration + 0.25);
  }

  private triggerPadChord(
    chord: number[],
    time: number,
    duration: number,
    sc: SoundscapeId
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const voices = chord.slice(1);
    const isSleep = this.config.state === "sleep";
    const attack = isSleep ? 2.4 : sc === "ambient" ? 1.5 : 0.55;
    const release = isSleep ? 2.6 : 1.1;

    voices.forEach((midi, idx) => {
      const freq = midiToFreq(midi);
      const detuneList =
        sc === "ambient" || sc === "cinematic" ? [-5.5, 5.5] : [0];

      detuneList.forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();

        if (sc === "cinematic") {
          osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
        } else if (sc === "piano" || sc === "lofi") {
          osc.type = idx === 0 ? "triangle" : "sine";
        } else {
          osc.type = idx % 2 === 0 ? "sine" : "triangle";
        }

        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detuneCents, time);

        const baseGain =
          (sc === "ambient" ? 0.052 : sc === "cinematic" ? 0.032 : 0.044) /
          detuneList.length;
        const peak = isSleep ? baseGain * 0.85 : baseGain;

        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(peak, time + attack);
        g.gain.setValueAtTime(
          peak * 0.84,
          Math.max(time + attack + 0.05, time + duration - release)
        );
        g.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.2);

        osc.connect(g);
        g.connect(this.musicModBus!);

        this.trackSource(osc);
        osc.start(time);
        osc.stop(time + duration + 0.3);
      });
    });
  }

  private triggerKeysStab(
    notes: number[],
    time: number,
    duration: number,
    sc: SoundscapeId,
    scaleAmp: number
  ) {
    notes.forEach((midi, idx) => {
      const stagger = idx * 0.032;
      if (sc === "piano") {
        this.triggerFeltPianoNote(midi, time + stagger, duration, 0.036 * scaleAmp);
      } else {
        this.triggerRhodesNote(midi, time + stagger, duration, 0.034 * scaleAmp);
      }
    });
  }

  private triggerRhodesNote(
    midi: number,
    time: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const carrier = ctx.createOscillator();
    const tine = ctx.createOscillator();
    const tineGain = ctx.createGain();
    const outGain = ctx.createGain();

    carrier.type = "sine";
    tine.type = "sine";
    carrier.frequency.setValueAtTime(freq, time);
    tine.frequency.setValueAtTime(freq * 3, time);

    tineGain.gain.setValueAtTime(amp * 0.38, time);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

    outGain.gain.setValueAtTime(0.0001, time);
    outGain.gain.linearRampToValueAtTime(amp, time + 0.022);
    outGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    carrier.connect(outGain);
    tine.connect(tineGain);
    tineGain.connect(outGain);
    outGain.connect(this.musicModBus);

    this.trackSource(carrier);
    this.trackSource(tine);
    carrier.start(time);
    tine.start(time);
    carrier.stop(time + duration + 0.08);
    tine.stop(time + 0.42);
  }

  private triggerFeltPianoNote(
    midi: number,
    time: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const body = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const hGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const outGain = ctx.createGain();

    body.type = "triangle";
    harmonic.type = "sine";
    body.frequency.setValueAtTime(freq, time);
    harmonic.frequency.setValueAtTime(freq * 2, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(2400, freq * 3.8), time);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(320, freq * 1.4),
      time + duration * 0.8
    );

    hGain.gain.setValueAtTime(0.24, time);
    hGain.gain.exponentialRampToValueAtTime(0.02, time + 0.65);

    outGain.gain.setValueAtTime(0.0001, time);
    outGain.gain.linearRampToValueAtTime(amp, time + 0.028);
    outGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    body.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(outGain);
    outGain.connect(this.musicModBus);

    this.trackSource(body);
    this.trackSource(harmonic);
    body.start(time);
    harmonic.start(time);
    body.stop(time + duration + 0.1);
    harmonic.stop(time + duration + 0.1);
  }

  private triggerSynthPluck(
    midi: number,
    time: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(Math.min(3200, freq * 4.5), time);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(400, freq * 1.2),
      time + duration
    );

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicModBus);

    this.trackSource(osc);
    osc.start(time);
    osc.stop(time + duration + 0.08);
  }

  private triggerKalimbaPluck(
    midi: number,
    time: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const oGain = ctx.createGain();
    const g = ctx.createGain();

    osc.type = "sine";
    overtone.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.008, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.03);
    overtone.frequency.setValueAtTime(freq * 2.98, time);

    oGain.gain.setValueAtTime(amp * 0.22, time);
    oGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(g);
    overtone.connect(oGain);
    oGain.connect(g);
    g.connect(this.musicModBus);

    this.trackSource(osc);
    this.trackSource(overtone);
    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.08);
    overtone.stop(time + 0.18);
  }

  private triggerShimmerTone(
    midi: number,
    time: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + duration * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(g);
    g.connect(this.musicModBus);

    this.trackSource(osc);
    osc.start(time);
    osc.stop(time + duration + 0.12);
  }

  private triggerSoftKick(time: number, amp: number) {
    if (!this.ctx || !this.musicDryGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(98, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.11);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(g);
    g.connect(this.musicDryGain);

    this.trackSource(osc);
    osc.start(time);
    osc.stop(time + 0.28);
  }

  private triggerSoftBrush(time: number, amp: number) {
    if (!this.ctx || !this.musicModBus) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3400;
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, time);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicModBus);

    this.trackSource(src);
    src.start(time);
  }

  private trackSource(node: AudioScheduledSourceNode) {
    this.activeOscillators.add(node);
    node.onended = () => {
      this.activeOscillators.delete(node);
    };
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getModulationPhase(): number {
    if (!this.ctx) return 0;
    const elapsed = this.ctx.currentTime - this.engineStartTime;
    return (elapsed * this.config.activity.modHz) % 1;
  }

  public dispose() {
    this.pause();
    if (this.recitationAudio) {
      this.recitationAudio.pause();
      this.recitationAudio.src = "";
      this.recitationAudio = null;
    }
    this.activeOscillators.forEach((n) => {
      try {
        n.stop();
      } catch {
        // ignore
      }
    });
    this.activeOscillators.clear();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
