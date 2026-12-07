export type MentalState = "focus" | "relax" | "sleep" | "rahman";

export type NeuralLevel = "low" | "medium" | "high";

export type ModRateOverride = "auto" | "off" | "8" | "16" | "32" | "40";

export type StochasticNoiseType = "off" | "pink" | "white";

export type SoundscapeId =
  | "lofi"
  | "ambient"
  | "piano"
  | "cinematic"
  | "organic";

export type AmbientLayerId =
  | "forest-rain"
  | "light-rain"
  | "ocean-waves"
  | "mountain-river"
  | "pine-wind"
  | "campfire"
  | "dawn-birds"
  | "night-crickets"
  | "thunder"
  | "brown-noise";

export type VisualizerMode = "wave" | "pulse" | "breath" | "still";

export interface ActivityProfile {
  id: string;
  state: MentalState;
  name: string;
  tagline: string;
  description: string;
  modHz: number;
  endModHz?: number; // For US Patent 10,653,857 progressive sleep descent
  descentMinutes?: number;
  bandLabel: string;
  metricalRatioLabel: string;
  bpm: number;
  defaultDurationMin: number;
  recommendedSoundscape: SoundscapeId;
  defaultWarmth: number; // 0..100 (higher = warmer/darker)
  hasPulseRhythm: boolean;
  recommendedNeuralLevel?: NeuralLevel;
  recommendedHrvSwell?: boolean; // Bernardi et al. (2009) Circulation 0.1 Hz 10s wave
  recommendedSlowWavePulses?: boolean; // Ngo et al. (2013) Neuron 50ms pink-noise doublets
  recommendedStochasticNoise?: StochasticNoiseType; // Nigg et al. (2024) JAACAP pink/white SR
  recommendedAmbient?: Partial<Record<AmbientLayerId, number>>;
  isRecitation?: boolean;
  isFullRelaxation?: boolean;
  researchCitation: string;
  breathPattern?: {
    label: string;
    inhaleSec: number;
    holdSec: number;
    exhaleSec: number;
    restSec: number;
  };
  isPowerNap?: boolean;
}

export interface SoundscapeProfile {
  id: SoundscapeId;
  name: string;
  shortName: string;
  description: string;
  textureTag: string;
}

export interface AmbientLayerDef {
  id: AmbientLayerId;
  name: string;
  description: string;
  category: "water" | "woodland" | "atmosphere";
  stockUrl?: string; // Verified CC0 / Pixabay stock MP3 URL (jsDelivr CDN, CORS *)
  fallbackSynth: "rain" | "brown" | "ocean" | "fireplace" | "wind";
  gainScale: number;
}

export interface LandscapeScene {
  id: string;
  name: string;
  subtitle: string;
  layers: Partial<Record<AmbientLayerId, number>>;
}

export interface SavedPreset {
  id: string;
  name: string;
  createdAt: number;
  state: MentalState;
  activityId: string;
  soundscape: SoundscapeId;
  neuralLevel: NeuralLevel;
  modRateOverride?: ModRateOverride;
  bandLimitedAM?: boolean;
  salienceReduction?: boolean;
  hrvSwellEnabled?: boolean;
  slowWavePulsesEnabled?: boolean;
  stochasticNoiseType?: StochasticNoiseType;
  stochasticNoiseLevel?: number;
  binauralEnabled: boolean;
  spatialEnabled: boolean;
  warmth: number;
  durationMin: number; // 0 = infinite
  ambientLevels: Record<AmbientLayerId, number>;
}

export interface SessionRecord {
  id: string;
  completedAt: number;
  state: MentalState;
  activityName: string;
  soundscapeName: string;
  durationSec: number;
}

export interface ChordProgression {
  keyName: string;
  chords: number[][];
  scale: number[];
}

export const MENTAL_STATES: {
  id: MentalState;
  label: string;
  subtitle: string;
  bandSummary: string;
}[] = [
  {
    id: "focus",
    label: "Focus",
    subtitle: "Sustained attention & flow",
    bandSummary: "12–16 Hz Beta · 200Hz–1kHz AM",
  },
  {
    id: "relax",
    label: "Relax",
    subtitle: "Calm nervous system reset",
    bandSummary: "6–10 Hz Alpha/Theta",
  },
  {
    id: "sleep",
    label: "Sleep",
    subtitle: "Progressive delta descent",
    bandSummary: "4.0 → 1.5 Hz Slow-Wave Delta",
  },
  {
    id: "rahman",
    label: "Surah Rahman",
    subtitle: "Pure Quranic recitation & tranquility",
    bandSummary: "Surah 55 · 14:26 Pure Recitation",
  },
];

// Grounded directly in Woods et al. (2024) Communications Biology (PMC11499863, NSF #1720698)
// and Brain.fm US Patents 11,957,467 (phase-locked metrical AM) & 10,653,857 (sleep descent & salience)
export const ACTIVITIES: ActivityProfile[] = [
  // FOCUS
  {
    id: "deep-work",
    state: "focus",
    name: "Deep Work",
    tagline: "16 Hz 32nd-note beta lock",
    description:
      "Exact Woods et al. (2024) Focus protocol: 120 BPM metrical grid with phase-locked 16 Hz beta amplitude modulation confined strictly to the 200 Hz–1 kHz cochlear band.",
    modHz: 16.0,
    bandLabel: "16.0 Hz Beta",
    metricalRatioLabel: "32nd-note @ 120 BPM",
    bpm: 120,
    defaultDurationMin: 45,
    recommendedSoundscape: "lofi",
    defaultWarmth: 36,
    hasPulseRhythm: true,
    recommendedNeuralLevel: "medium",
    researchCitation: "Woods et al., Comms Biology 2024 (Exp. 1–4, 16 Hz AM)",
  },
  {
    id: "adhd-boost",
    state: "focus",
    name: "ADHD Focus",
    tagline: "16 Hz high AM + Pink 1/f SR",
    description:
      "Combines Woods et al. (2024) Exp. 4 high-depth 16 Hz beta modulation with calibrated Pink 1/f stochastic resonance noise (Nigg et al., JAACAP 2024 meta-analysis, g=0.249).",
    modHz: 16.0,
    bandLabel: "16.0 Hz Beta · High",
    metricalRatioLabel: "32nd-note @ 120 BPM",
    bpm: 120,
    defaultDurationMin: 25,
    recommendedSoundscape: "cinematic",
    defaultWarmth: 26,
    hasPulseRhythm: true,
    recommendedNeuralLevel: "high",
    recommendedStochasticNoise: "pink",
    researchCitation: "Woods et al. 2024 + Nigg et al., JAACAP 2024 (g=0.249)",
  },
  {
    id: "gamma-clarity",
    state: "focus",
    name: "Gamma Clarity",
    tagline: "40 Hz precision gamma binding",
    description:
      "Smooth 40 Hz gamma modulation confined to 200 Hz–1 kHz (25 ms cycle) inspired by MIT GENUS auditory gamma entrainment research (Martorell et al., Cell 2019).",
    modHz: 40.0,
    bandLabel: "40.0 Hz Gamma",
    metricalRatioLabel: "25 ms cycle @ 120 BPM",
    bpm: 120,
    defaultDurationMin: 30,
    recommendedSoundscape: "cinematic",
    defaultWarmth: 30,
    hasPulseRhythm: true,
    recommendedNeuralLevel: "medium",
    researchCitation: "Martorell et al., Cell 2019 (40 Hz Auditory GENUS)",
  },
  {
    id: "creative-flow",
    state: "focus",
    name: "Creative Flow",
    tagline: "14 Hz SMR open ideation",
    description:
      "105 BPM grid locked to 14 Hz low-beta modulation (matching the 12–16 Hz frontocentral EEG PLV cluster in Woods et al. Fig. 5) with spacious harmonic phrasing.",
    modHz: 14.0,
    bandLabel: "14.0 Hz Low Beta",
    metricalRatioLabel: "32nd-note @ 105 BPM",
    bpm: 105,
    defaultDurationMin: 30,
    recommendedSoundscape: "ambient",
    defaultWarmth: 32,
    hasPulseRhythm: true,
    recommendedNeuralLevel: "medium",
    researchCitation: "Woods et al. 2024 Exp. 3 (12–16 Hz EEG PLV peaks)",
  },
  {
    id: "study-reading",
    state: "focus",
    name: "Study & Reading",
    tagline: "12 Hz low-salience comprehension",
    description:
      "90 BPM non-percussive felt keys with 12 Hz low-beta modulation and speech-band salience reduction so text comprehension remains undisturbed.",
    modHz: 12.0,
    bandLabel: "12.0 Hz SMR/Beta",
    metricalRatioLabel: "32nd-note @ 90 BPM",
    bpm: 90,
    defaultDurationMin: 30,
    recommendedSoundscape: "piano",
    defaultWarmth: 48,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "low",
    researchCitation: "Salience reduction (Kayser 2005; US Pat. 10,653,857)",
  },

  // RELAX
  {
    id: "hrv-resonance",
    state: "relax",
    name: "HRV Resonance",
    tagline: "0.1 Hz (10s) vagal & breath sync",
    description:
      "Applies Bernardi et al. (Circulation 2009) 10-second (0.1 Hz / 6 cycles/min) acoustic phrase swells to synchronize Mayer blood-pressure waves, respiration, and heart-rate variability.",
    modHz: 8.0,
    bandLabel: "0.1 Hz HRV + 8 Hz Alpha",
    metricalRatioLabel: "10s phrase @ 60 BPM",
    bpm: 60,
    defaultDurationMin: 15,
    recommendedSoundscape: "piano",
    defaultWarmth: 50,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "low",
    recommendedHrvSwell: true,
    researchCitation: "Bernardi et al., Circulation 2009 (0.1 Hz Mayer/HRV sync)",
    breathPattern: {
      label: "5–5 HRV Coherence (0.1 Hz · 6/min)",
      inhaleSec: 5,
      holdSec: 0,
      exhaleSec: 5,
      restSec: 0,
    },
  },
  {
    id: "decompress",
    state: "relax",
    name: "Decompress",
    tagline: "8 Hz alpha nervous reset",
    description:
      "60 BPM calm harmonic drift with 8 Hz alpha modulation (exact lower-bound rate tested in Woods et al. Exp. 4) to ease cognitive arousal without drowsiness.",
    modHz: 8.0,
    bandLabel: "8.0 Hz Alpha",
    metricalRatioLabel: "32nd-note @ 60 BPM",
    bpm: 60,
    defaultDurationMin: 15,
    recommendedSoundscape: "ambient",
    defaultWarmth: 56,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "medium",
    researchCitation: "Alpha 8–12 Hz cortical relaxation (Woods et al. 2024)",
    breathPattern: {
      label: "4–4–4–4 Box Breathing",
      inhaleSec: 4,
      holdSec: 4,
      exhaleSec: 4,
      restSec: 4,
    },
  },
  {
    id: "meditate",
    state: "relax",
    name: "Meditate",
    tagline: "6 Hz theta quiet stillness",
    description:
      "60 BPM spacious drones with 6 Hz theta modulation and gentle 3D spatial drift for deep, effortless meditative focus.",
    modHz: 6.0,
    bandLabel: "6.0 Hz Theta",
    metricalRatioLabel: "6× grid @ 60 BPM",
    bpm: 60,
    defaultDurationMin: 15,
    recommendedSoundscape: "organic",
    defaultWarmth: 64,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "medium",
    researchCitation: "Theta 4–8 Hz meditative entrainment protocol",
    breathPattern: {
      label: "4–7–8 Calm Breath",
      inhaleSec: 4,
      holdSec: 7,
      exhaleSec: 8,
      restSec: 1,
    },
  },
  {
    id: "recharge",
    state: "relax",
    name: "Recharge",
    tagline: "10 Hz restorative break",
    description:
      "75 BPM warm acoustic keys locked to 10 Hz mid-alpha modulation—calibrated for 5–15 minute breaks between deep work sprints.",
    modHz: 10.0,
    bandLabel: "10.0 Hz Mid-Alpha",
    metricalRatioLabel: "32nd-note @ 75 BPM",
    bpm: 75,
    defaultDurationMin: 10,
    recommendedSoundscape: "piano",
    defaultWarmth: 44,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "low",
    researchCitation: "Mid-alpha 10 Hz wakeful recovery",
    breathPattern: {
      label: "4–2–6 Recovery Breath",
      inhaleSec: 4,
      holdSec: 2,
      exhaleSec: 6,
      restSec: 0,
    },
  },

  // SLEEP (US Patent 10,653,857 Progressive Descent Protocol)
  {
    id: "deep-sleep",
    state: "sleep",
    name: "Deep Sleep",
    tagline: "4.0 → 1.5 Hz slow-wave descent",
    description:
      "Implements Brain.fm's sleep descent protocol (US Patent 10,653,857): starts at 4 Hz light-theta and gradually tapers down to 1.5 Hz slow-wave delta with minimal salience.",
    modHz: 4.0,
    endModHz: 1.5,
    descentMinutes: 12,
    bandLabel: "4.0 → 1.5 Hz Delta",
    metricalRatioLabel: "Progressive descent",
    bpm: 48,
    defaultDurationMin: 60,
    recommendedSoundscape: "ambient",
    defaultWarmth: 85,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "medium",
    researchCitation: "US Patent 10,653,857 (Slow-Wave Delta 0.5–2 Hz descent)",
    breathPattern: {
      label: "4–7–8 Sleep Descent",
      inhaleSec: 4,
      holdSec: 7,
      exhaleSec: 8,
      restSec: 1,
    },
  },
  {
    id: "slow-wave-memory",
    state: "sleep",
    name: "Slow-Wave Memory",
    tagline: "0.85 Hz pink-noise sleep pulses",
    description:
      "Pairs slow-wave delta descent with ultra-soft 50 ms 1/f pink-noise paired pulses at 0.85 Hz (5 ms cosine ramps), inspired by Ngo et al. (Neuron 2013) slow-oscillation memory research.",
    modHz: 3.0,
    endModHz: 0.85,
    descentMinutes: 10,
    bandLabel: "0.85 Hz SO + Pink Pulses",
    metricalRatioLabel: "50 ms doublets @ 0.85 Hz",
    bpm: 48,
    defaultDurationMin: 60,
    recommendedSoundscape: "ambient",
    defaultWarmth: 86,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "low",
    recommendedSlowWavePulses: true,
    researchCitation: "Ngo et al., Neuron 2013 (50 ms pink-noise SO doublets)",
    breathPattern: {
      label: "5–5 Slow-Wave Descent (0.1 Hz)",
      inhaleSec: 5,
      holdSec: 0,
      exhaleSec: 5,
      restSec: 0,
    },
  },
  {
    id: "power-nap",
    state: "sleep",
    name: "Power Nap",
    tagline: "Theta rest + salience wake lift",
    description:
      "Eases from 6 Hz down to 3 Hz theta rest, then increases spectral salience and lifts modulation to 10 Hz alpha in the final 90 seconds with a soft wake bell.",
    modHz: 6.0,
    endModHz: 3.0,
    descentMinutes: 6,
    bandLabel: "6.0 → 3.0 Hz Theta",
    metricalRatioLabel: "Descent + wake arc",
    bpm: 52,
    defaultDurationMin: 20,
    recommendedSoundscape: "organic",
    defaultWarmth: 74,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "medium",
    researchCitation: "US Patent 10,653,857 (Timed nap & wake salience lift)",
    isPowerNap: true,
    breathPattern: {
      label: "4–4–6 Rest Breath",
      inhaleSec: 4,
      holdSec: 4,
      exhaleSec: 6,
      restSec: 2,
    },
  },
  {
    id: "wind-down",
    state: "sleep",
    name: "Wind-Down",
    tagline: "8.0 → 3.5 Hz evening transition",
    description:
      "Gradually steps down from 8 Hz alpha into 3.5 Hz low-theta across your pre-sleep window with dark, low-salience felt chords.",
    modHz: 8.0,
    endModHz: 3.5,
    descentMinutes: 15,
    bandLabel: "8.0 → 3.5 Hz Alpha-Theta",
    metricalRatioLabel: "Progressive taper",
    bpm: 54,
    defaultDurationMin: 30,
    recommendedSoundscape: "piano",
    defaultWarmth: 76,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "low",
    researchCitation: "US Patent 10,653,857 (Pre-sleep salience taper)",
    breathPattern: {
      label: "4–7–8 Wind-Down",
      inhaleSec: 4,
      holdSec: 7,
      exhaleSec: 8,
      restSec: 1,
    },
  },

  // SURAH AR-RAHMAN (Pure Recitation & Full Relaxation with 2–8 Hz Theta/Delta Waves)
  {
    id: "rahman-full-relax",
    state: "rahman",
    name: "Full Relaxation",
    tagline: "4 Hz theta waves + dimmed Surah",
    description:
      "Deep relaxation sanctuary: 4 Hz theta acoustic waves (adjustable 2–8 Hz AM + binaural) with Surah Ar-Rahman softly dimmed underneath, gentle rain & ocean waves, and a 5–5 breath pacer.",
    modHz: 4.0,
    bandLabel: "4.0 Hz Theta · Dimmed Surah",
    metricalRatioLabel: "4 Hz Theta + Dimmed Recitation",
    bpm: 54,
    defaultDurationMin: 20,
    recommendedSoundscape: "ambient",
    defaultWarmth: 72,
    hasPulseRhythm: false,
    recommendedNeuralLevel: "medium",
    isRecitation: true,
    isFullRelaxation: true,
    recommendedHrvSwell: true,
    recommendedAmbient: { "forest-rain": 0.18, "ocean-waves": 0.16 },
    researchCitation:
      "4 Hz Theta Entrainment + Surah Ar-Rahman (J. Rel. Health 2021) + 0.1 Hz HRV",
    breathPattern: {
      label: "5–5 Full Relaxation Breath (0.1 Hz · 6/min)",
      inhaleSec: 5,
      holdSec: 0,
      exhaleSec: 5,
      restSec: 0,
    },
  },
  {
    id: "rahman-pure",
    state: "rahman",
    name: "Pure Recitation",
    tagline: "Unaltered Surah Ar-Rahman (14:26)",
    description:
      "Pure, studio-clear recitation of Surah Ar-Rahman (Be Heaven) with zero synthetic audio or distortion — supporting spiritual calm, alpha relaxation, and heart-rate steadiness.",
    modHz: 0,
    bandLabel: "Pure Recitation · Surah 55",
    metricalRatioLabel: "14:26 · Pure Audio",
    bpm: 60,
    defaultDurationMin: 15,
    recommendedSoundscape: "ambient",
    defaultWarmth: 20,
    hasPulseRhythm: false,
    isRecitation: true,
    recommendedAmbient: {},
    researchCitation:
      "J. Religion & Health (2019, 2021) · Frontal alpha & BP modulation",
    breathPattern: {
      label: "5–5 Serene Breath (0.1 Hz)",
      inhaleSec: 5,
      holdSec: 0,
      exhaleSec: 5,
      restSec: 0,
    },
  },
  {
    id: "rahman-rain",
    state: "rahman",
    name: "Soft Rain",
    tagline: "Surah Ar-Rahman + gentle forest rain",
    description:
      "Pairs the pure recitation of Surah Ar-Rahman with delicate woodland raindrops in the background for peaceful reflection and emotional release.",
    modHz: 0,
    bandLabel: "Recitation + Forest Rain",
    metricalRatioLabel: "14:26 · Natural Ambience",
    bpm: 60,
    defaultDurationMin: 15,
    recommendedSoundscape: "ambient",
    defaultWarmth: 20,
    hasPulseRhythm: false,
    isRecitation: true,
    recommendedAmbient: { "forest-rain": 0.24 },
    researchCitation:
      "Surah Ar-Rahman (J. Rel. Health 2021) + Nature HRV (Sci. Rep. 2017)",
    breathPattern: {
      label: "5–5 Serene Breath (0.1 Hz)",
      inhaleSec: 5,
      holdSec: 0,
      exhaleSec: 5,
      restSec: 0,
    },
  },
  {
    id: "rahman-night",
    state: "rahman",
    name: "Night Stillness",
    tagline: "Surah Ar-Rahman + calm night breeze",
    description:
      "Evening listening pairing pure Surah Ar-Rahman recitation with soft pine-forest breeze — ideal before sleep or during quiet late-night reflection.",
    modHz: 0,
    bandLabel: "Recitation + Night Breeze",
    metricalRatioLabel: "14:26 · Evening Calm",
    bpm: 60,
    defaultDurationMin: 30,
    recommendedSoundscape: "ambient",
    defaultWarmth: 20,
    hasPulseRhythm: false,
    isRecitation: true,
    recommendedAmbient: { "pine-wind": 0.22 },
    researchCitation:
      "Surah Ar-Rahman Clinical Recitation · Evening Tranquility",
    breathPattern: {
      label: "4–7–8 Tranquil Night Breath",
      inhaleSec: 4,
      holdSec: 7,
      exhaleSec: 8,
      restSec: 1,
    },
  },
];

export const SOUNDSCAPES: SoundscapeProfile[] = [
  {
    id: "lofi",
    name: "Lo-Fi Electronic",
    shortName: "Lo-Fi",
    description: "Warm electric keys, soft sub-bass, muted rhythmic pulse",
    textureTag: "Warm keys",
  },
  {
    id: "ambient",
    name: "Atmospheric Ambient",
    shortName: "Ambient",
    description: "Lush detuned pads, slow filter swells, spacious reverb",
    textureTag: "Evolving pads",
  },
  {
    id: "piano",
    name: "Felt Piano & Strings",
    shortName: "Piano",
    description: "Soft-hammer acoustic harmonics over silky bowed strings",
    textureTag: "Acoustic",
  },
  {
    id: "cinematic",
    name: "Cinematic Synth",
    shortName: "Cinematic",
    description: "Analog bass foundation, crystalline arpeggios, echo drift",
    textureTag: "Structured",
  },
  {
    id: "organic",
    name: "Organic Minimal",
    shortName: "Organic",
    description: "Gentle wooden kalimba plucks layered on resonant drones",
    textureTag: "Minimal",
  },
];

// Verified Pixabay-licensed stock landscape field recordings served via jsDelivr CDN (CORS *)
// with automatic offline procedural Web Audio fallback.
const STOCK_CDN = "https://cdn.jsdelivr.net/gh/remvze/moodist@main/public/sounds";

export const AMBIENT_LAYERS: AmbientLayerDef[] = [
  {
    id: "forest-rain",
    name: "Forest Rain",
    description: "Raindrops falling softly through woodland leaves",
    category: "water",
    stockUrl: `${STOCK_CDN}/rain/rain-on-leaves.mp3`,
    fallbackSynth: "rain",
    gainScale: 0.72,
  },
  {
    id: "light-rain",
    name: "Gentle Rain",
    description: "Steady outdoor rainfall blanket",
    category: "water",
    stockUrl: `${STOCK_CDN}/rain/light-rain.mp3`,
    fallbackSynth: "rain",
    gainScale: 0.68,
  },
  {
    id: "ocean-waves",
    name: "Ocean Waves",
    description: "Rolling coastal surf along the shoreline",
    category: "water",
    stockUrl: `${STOCK_CDN}/nature/waves.mp3`,
    fallbackSynth: "ocean",
    gainScale: 0.72,
  },
  {
    id: "mountain-river",
    name: "Mountain River",
    description: "Flowing alpine stream & smooth water currents",
    category: "water",
    stockUrl: `${STOCK_CDN}/nature/river.mp3`,
    fallbackSynth: "ocean",
    gainScale: 0.66,
  },
  {
    id: "pine-wind",
    name: "Pine Forest Wind",
    description: "Breeze rustling through evergreen trees",
    category: "woodland",
    stockUrl: `${STOCK_CDN}/nature/wind-in-trees.mp3`,
    fallbackSynth: "wind",
    gainScale: 0.75,
  },
  {
    id: "dawn-birds",
    name: "Forest Birds",
    description: "Calm morning woodland birdsong",
    category: "woodland",
    stockUrl: `${STOCK_CDN}/animals/birds.mp3`,
    fallbackSynth: "wind",
    gainScale: 0.52,
  },
  {
    id: "night-crickets",
    name: "Night Meadow",
    description: "Evening crickets under open summer sky",
    category: "woodland",
    stockUrl: `${STOCK_CDN}/animals/crickets.mp3`,
    fallbackSynth: "wind",
    gainScale: 0.5,
  },
  {
    id: "campfire",
    name: "Campfire",
    description: "Warm crackling hearth & cedar embers",
    category: "atmosphere",
    stockUrl: `${STOCK_CDN}/nature/campfire.mp3`,
    fallbackSynth: "fireplace",
    gainScale: 0.75,
  },
  {
    id: "thunder",
    name: "Distant Thunder",
    description: "Low rolling storm rumble on the horizon",
    category: "atmosphere",
    stockUrl: `${STOCK_CDN}/rain/thunder.mp3`,
    fallbackSynth: "brown",
    gainScale: 0.68,
  },
  {
    id: "brown-noise",
    name: "Warm Brown Noise",
    description: "Synthesized deep low-frequency distraction mask",
    category: "atmosphere",
    fallbackSynth: "brown",
    gainScale: 0.28,
  },
];

export const LANDSCAPE_SCENES: LandscapeScene[] = [
  {
    id: "rainy-cabin",
    name: "Rainy Cabin",
    subtitle: "Forest Rain + Campfire",
    layers: { "forest-rain": 0.52, campfire: 0.36 },
  },
  {
    id: "coastal-breeze",
    name: "Coastal Horizon",
    subtitle: "Ocean Waves + Pine Wind",
    layers: { "ocean-waves": 0.56, "pine-wind": 0.28 },
  },
  {
    id: "alpine-morning",
    name: "Alpine Morning",
    subtitle: "Mountain River + Birds",
    layers: { "mountain-river": 0.48, "dawn-birds": 0.3 },
  },
  {
    id: "midnight-storm",
    name: "Midnight Storm",
    subtitle: "Gentle Rain + Thunder",
    layers: { "light-rain": 0.48, thunder: 0.38 },
  },
  {
    id: "starlit-meadow",
    name: "Starlit Meadow",
    subtitle: "Night Meadow + Pine Wind",
    layers: { "night-crickets": 0.42, "pine-wind": 0.3 },
  },
];

export const DEFAULT_AMBIENT_LEVELS: Record<AmbientLayerId, number> = {
  "forest-rain": 0,
  "light-rain": 0,
  "ocean-waves": 0,
  "mountain-river": 0,
  "pine-wind": 0,
  campfire: 0,
  "dawn-birds": 0,
  "night-crickets": 0,
  thunder: 0,
  "brown-noise": 0,
};

export const NEURAL_LEVELS: {
  id: NeuralLevel;
  label: string;
  depthPercent: number;
  amDepth: number;
  binauralGain: number;
  note: string;
}[] = [
  {
    id: "low",
    label: "Low",
    depthPercent: 18,
    amDepth: 0.18,
    binauralGain: 0.028,
    note: "Subtle 200Hz–1kHz modulation; transparent for reading & light work.",
  },
  {
    id: "medium",
    label: "Medium",
    depthPercent: 34,
    amDepth: 0.34,
    binauralGain: 0.048,
    note: "Woods et al. (2024) standard depth; balanced cortical phase-locking.",
  },
  {
    id: "high",
    label: "High",
    depthPercent: 54,
    amDepth: 0.54,
    binauralGain: 0.068,
    note: "Strong 200Hz–1kHz AM depth; tailored for ADHD / high distraction.",
  },
];

export const MOD_RATE_OVERRIDES: {
  id: ModRateOverride;
  label: string;
  hz: number | null;
  note: string;
}[] = [
  { id: "auto", label: "Auto", hz: null, note: "Activity research target" },
  { id: "off", label: "Off", hz: 0, note: "Unmodulated control (Woods Exp. 4)" },
  { id: "8", label: "8 Hz", hz: 8, note: "16th-note Alpha (Woods Exp. 4)" },
  { id: "16", label: "16 Hz", hz: 16, note: "32nd-note Beta · Best for ADHD" },
  { id: "32", label: "32 Hz", hz: 32, note: "64th-note Gamma (Woods Exp. 4)" },
  { id: "40", label: "40 Hz", hz: 40, note: "25 ms Gamma (Martorell, Cell 2019)" },
];

export const DURATION_PRESETS = [
  { label: "15m", minutes: 15 },
  { label: "25m", minutes: 25 },
  { label: "30m", minutes: 30 },
  { label: "45m", minutes: 45 },
  { label: "60m", minutes: 60 },
  { label: "90m", minutes: 90 },
  { label: "∞", minutes: 0 },
];

export const TRACK_NAMES: Record<MentalState, string[]> = {
  focus: [
    "Kinetic Horizon",
    "Amber Meridian",
    "Parallel Lattice",
    "Steady Current",
    "Glass Architecture",
    "Carbon Vector",
    "Loom & Rhythm",
    "Clear Alignment",
  ],
  relax: [
    "Still Water",
    "Cedar Afternoon",
    "Velvet Horizon",
    "Open Courtyard",
    "Soft Drift",
    "Warm Canopy",
    "Harbor Light",
    "Quiet Clearing",
  ],
  sleep: [
    "Midnight Tide",
    "Deep Lantern",
    "Velvet Nocturne",
    "Slow Orbit",
    "Shadowed Meadow",
    "Lunar Drift",
    "Silent Estuary",
    "Restful Hollow",
  ],
  rahman: ["Surah Ar-Rahman · Be Heaven"],
};

// Carefully voiced chord progressions (no harsh dissonance, rich 7th/9th/sus intervals)
export const PROGRESSIONS: Record<MentalState, ChordProgression[]> = {
  focus: [
    {
      keyName: "D Dorian",
      chords: [
        [38, 50, 57, 60, 64], // Dm9
        [46, 53, 57, 62, 65], // Bbmaj7
        [48, 55, 60, 64, 69], // C6/9
        [45, 52, 57, 60, 64], // Am7
      ],
      scale: [62, 64, 65, 67, 69, 71, 72, 74, 76],
    },
    {
      keyName: "F Major 9",
      chords: [
        [41, 53, 57, 60, 64], // Fmaj7
        [43, 55, 59, 62, 67], // G6
        [40, 52, 55, 59, 62], // Em7
        [45, 55, 60, 64, 67], // Am9
      ],
      scale: [60, 62, 64, 65, 67, 69, 72, 74, 76],
    },
    {
      keyName: "C Minor 9",
      chords: [
        [36, 48, 55, 58, 62], // Cm9
        [44, 51, 55, 60, 63], // Abmaj7
        [39, 51, 55, 58, 62], // Ebmaj9
        [46, 53, 58, 62, 67], // Bb6
      ],
      scale: [60, 62, 63, 65, 67, 70, 72, 74, 75],
    },
    {
      keyName: "A Dorian",
      chords: [
        [45, 52, 57, 60, 64], // Am9
        [41, 53, 57, 60, 64], // Fmaj7
        [43, 50, 55, 59, 64], // G6
        [40, 52, 55, 59, 62], // Em7
      ],
      scale: [57, 59, 60, 62, 64, 67, 69, 71, 72],
    },
  ],
  relax: [
    {
      keyName: "C Lydian",
      chords: [
        [36, 48, 55, 59, 64], // Cmaj7
        [38, 50, 54, 57, 64], // Dadd9
        [41, 53, 57, 60, 64], // Fmaj7
        [43, 55, 60, 62, 67], // Gsus4
      ],
      scale: [60, 62, 64, 66, 67, 69, 71, 72, 74],
    },
    {
      keyName: "Eb Major 9",
      chords: [
        [39, 51, 55, 58, 62], // Ebmaj9
        [44, 51, 56, 60, 63], // Abmaj7
        [46, 53, 58, 60, 65], // Bbsus2
        [43, 50, 55, 58, 62], // Gm7
      ],
      scale: [58, 60, 62, 63, 65, 67, 70, 72, 74],
    },
    {
      keyName: "G Major 9",
      chords: [
        [43, 50, 55, 59, 66], // Gmaj7
        [40, 52, 55, 59, 62], // Em7
        [36, 48, 55, 59, 64], // Cmaj7
        [38, 50, 55, 57, 62], // Dsus4
      ],
      scale: [59, 62, 64, 66, 67, 69, 71, 74, 76],
    },
  ],
  sleep: [
    {
      keyName: "C Sub-Fifth",
      chords: [
        [36, 43, 48, 55, 62], // C5add9
        [32, 39, 44, 51, 58], // Ab5add9
        [29, 36, 41, 48, 55], // F5add9
        [31, 38, 43, 50, 55], // G5
      ],
      scale: [48, 50, 55, 58, 60, 62, 67],
    },
    {
      keyName: "D Nocturne",
      chords: [
        [38, 45, 50, 57, 64], // Dsus2
        [34, 41, 46, 53, 57], // Bbmaj7 open
        [36, 43, 48, 55, 60], // C5
        [33, 40, 45, 52, 57], // A5
      ],
      scale: [50, 52, 57, 60, 62, 64, 69],
    },
    {
      keyName: "F Deep Horizon",
      chords: [
        [29, 36, 41, 48, 53], // F5
        [34, 41, 46, 53, 58], // Bb5
        [31, 38, 43, 50, 53], // Gm7 open
        [36, 43, 48, 52, 55], // C open
      ],
      scale: [48, 53, 55, 57, 60, 62, 65],
    },
  ],
  rahman: [
    {
      keyName: "Surah 55",
      chords: [[36, 48, 55, 60, 64]],
      scale: [60, 62, 64, 67, 69],
    },
  ],
};

export function getActivityById(id: string): ActivityProfile {
  return ACTIVITIES.find((a) => a.id === id) ?? ACTIVITIES[0];
}

export function getActivitiesForState(state: MentalState): ActivityProfile[] {
  return ACTIVITIES.filter((a) => a.state === state);
}

export function getNeuralLevelConfig(level: NeuralLevel) {
  return NEURAL_LEVELS.find((n) => n.id === level) ?? NEURAL_LEVELS[1];
}

export function getSoundscapeById(id: SoundscapeId): SoundscapeProfile {
  return SOUNDSCAPES.find((s) => s.id === id) ?? SOUNDSCAPES[0];
}

export interface TrackMetadata {
  title: string;
  keyName: string;
  bpm: number;
  variationNumber: number;
}

export function getTrackMetadata(
  state: MentalState,
  activity: ActivityProfile,
  variationSeed: number
): TrackMetadata {
  const names = TRACK_NAMES[state];
  const progs = PROGRESSIONS[state];
  const seed = Math.abs(variationSeed);
  return {
    title: names[seed % names.length],
    keyName: progs[seed % progs.length].keyName,
    bpm: activity.bpm,
    variationNumber: (seed % 12) + 1,
  };
}
