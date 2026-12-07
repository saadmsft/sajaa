import type {
  AmbientLayerId,
  MentalState,
  ModRateOverride,
  NeuralLevel,
  SoundscapeId,
  StochasticNoiseType,
  VisualizerMode,
} from "@/audio/catalog";

export type Locale = "en" | "ar" | "ur";

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  dir: "ltr" | "rtl";
}

export const LOCALES: LocaleMeta[] = [
  { code: "en", shortLabel: "EN", nativeName: "English", dir: "ltr" },
  { code: "ar", shortLabel: "عربي", nativeName: "العربية", dir: "rtl" },
  { code: "ur", shortLabel: "اردو", nativeName: "اردو", dir: "rtl" },
];

export interface StudyCardText {
  title: string;
  meta: string;
  body: string;
}

export interface TranslationDict {
  brandName: string;
  brandSubtitle: string;
  docTitleIdle: string;
  states: Record<MentalState, { label: string; subtitle: string }>;
  header: {
    presets: string;
    todayTooltip: string;
    researchTooltip: string;
    zenEnter: string;
    zenExit: string;
  };
  visualizer: {
    live: string;
    ready: string;
    controlLabel: string;
    modes: Record<VisualizerMode, string>;
    breathPhases: {
      inhale: string;
      hold: string;
      exhale: string;
      rest: string;
    };
  };
  player: {
    startSession: string;
    pause: string;
    newTrack: string;
    saveMix: string;
    resetTimer: string;
    pomodoro: string;
    pomodoroFocus: (cycle: number) => string;
    pomodoroBreak: (cycle: number) => string;
    powerNapStages: {
      wake: string;
      descent: string;
      rest: string;
    };
    scienceLink: string;
    variationShort: string;
    hrvBadge: string;
    slowWaveBadge: string;
    pinkSrBadge: string;
    whiteSrBadge: string;
    loopRecitation: string;
    restartRecitation: string;
    surahSubtitle: string;
    surahRefrain: string;
    fullRelaxEnter: string;
    fullRelaxExit: string;
    sanctuaryCues: string[];
    relaxWaveTitle: string;
    surahLevelLabel: string;
    waveLevelLabel: string;
    dimmedTag: string;
    waveBands: { hz: number; label: string; tag: string }[];
  };
  dockTabs: {
    landscapes: string;
    soundscapes: string;
    neural: string;
    timer: string;
  };
  activities: Record<
    string,
    {
      name: string;
      tagline: string;
      description: string;
      citation: string;
      breathLabel?: string;
    }
  >;
  trackNames: Record<MentalState, string[]>;
  soundscapes: Record<
    SoundscapeId,
    { name: string; shortName: string; description: string; textureTag: string }
  >;
  landscapes: {
    scenesLabel: string;
    clear: (count: number) => string;
    categories: {
      all: string;
      water: string;
      woodland: string;
      atmosphere: string;
    };
    researchNote: string;
    badges: {
      stock: string;
      loading: string;
      synth: string;
    };
    scenes: Record<string, { name: string; subtitle: string }>;
    layers: Record<AmbientLayerId, { name: string; description: string }>;
  };
  neuralLab: {
    crossoverTitle: string;
    offControl: string;
    subBass: string;
    steadyDry: string;
    amActive: string;
    entrainment: string;
    cosineAm: (pct: number) => string;
    bypassed: string;
    airKeys: string;
    salienceSmooth: string;
    unfiltered: string;
    neuralEffectLevel: string;
    depthLabel: (pct: number) => string;
    levels: Record<NeuralLevel, { label: string; note: string }>;
    rateTitle: string;
    rateSubnote: string;
    rates: Record<ModRateOverride, { label: string; note: string }>;
    stochasticTitle: string;
    stochasticTag: string;
    stochasticTypes: Record<StochasticNoiseType, string>;
    snrLabel: string;
    warmthTitle: string;
    warmthCrisp: string;
    warmthWarm: string;
    warmthDark: string;
    warmthLeft: string;
    warmthRight: string;
    toggles: {
      bandLimit: { title: string; desc: string };
      salience: { title: string; desc: string };
      hrv: { title: string; desc: string };
      slowWave: { title: string; desc: string };
      spatial: { title: string; desc: string };
      binaural: { title: string; desc: string };
    };
  };
  timer: {
    sessionLength: string;
    infiniteFlow: string;
    minutesUnit: (m: number) => string;
    pomodoroCycleSummary: (f: number, b: number) => string;
    customPlaceholder: string;
    pomodoroTitle: string;
    pomodoroDesc: string;
    focusMinLabel: string;
    breakMinLabel: string;
    fadeOutTitle: string;
    fadeOutDesc: string;
  };
  modal: {
    presetsTab: string;
    statsTab: string;
    researchTab: string;
    presetPlaceholder: string;
    saveMix: string;
    noPresetsTitle: string;
    noPresetsDesc: string;
    load: string;
    todayLabel: (stateLabel: string) => string;
    recentSessions: (count: number) => string;
    clearLog: string;
    noSessionsTitle: string;
    noSessionsDesc: string;
    researchHeading: string;
    studiesBadge: string;
    studies: StudyCardText[];
    shortcutsHeading: string;
    shortcuts: [string, string][];
  };
  toasts: {
    newVariation: string;
    savedPreset: (name: string) => string;
    loadedPreset: (name: string) => string;
    landscapeScene: (name: string, sub: string) => string;
    pomodoroEnabled: (f: number, b: number) => string;
    pomodoroBreakStart: (cycle: number, brk: number) => string;
    pomodoroFocusStart: (cycle: number) => string;
    powerNapDone: string;
    sleepDone: string;
    sessionDone: (act: string) => string;
  };
  footer: {
    left: string;
    right: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    brandName: "Sa'jaa",
    brandSubtitle: "Neural focus, calm & sleep",
    docTitleIdle: "Sa'jaa (سَجَى) — Neural Focus, Relax & Sleep Audio",
    states: {
      focus: { label: "Focus", subtitle: "Sustained attention & flow" },
      relax: { label: "Relax", subtitle: "Calm nervous system reset" },
      sleep: { label: "Sleep", subtitle: "Progressive delta descent" },
      rahman: { label: "Surah Rahman", subtitle: "Pure Quranic recitation & calm" },
    },
    header: {
      presets: "Presets",
      todayTooltip: "Today's listening stats",
      researchTooltip: "Research & keyboard shortcuts",
      zenEnter: "Enter Zen mode",
      zenExit: "Exit Zen mode",
    },
    visualizer: {
      live: "LIVE",
      ready: "READY",
      controlLabel: "CONTROL (0 Hz)",
      modes: {
        wave: "Orb",
        pulse: "Spectrum",
        breath: "Breath",
        still: "Ribbon",
      },
      breathPhases: {
        inhale: "Inhale",
        hold: "Hold",
        exhale: "Exhale",
        rest: "Rest",
      },
    },
    player: {
      startSession: "Start Session",
      pause: "Pause",
      newTrack: "New Track",
      saveMix: "Save Mix",
      resetTimer: "Reset timer",
      pomodoro: "Pomodoro",
      pomodoroFocus: (c) => `Pomodoro Focus #${c}`,
      pomodoroBreak: (c) => `Break #${c}`,
      powerNapStages: {
        wake: "Gentle Wake Lift",
        descent: "Settling Descent",
        rest: "Theta Restoration",
      },
      scienceLink: "Science & Patents →",
      variationShort: "Var",
      hrvBadge: "0.1 Hz HRV Swell",
      slowWaveBadge: "0.85 Hz Pink Pulses",
      pinkSrBadge: "Pink 1/f SR",
      whiteSrBadge: "White SR",
      loopRecitation: "Loop Surah",
      restartRecitation: "Restart",
      surahSubtitle: "Surah Ar-Rahman (Be Heaven) · Chapter 55 · Pure Recitation",
      surahRefrain: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
      fullRelaxEnter: "Full Relaxation Mode",
      fullRelaxExit: "Exit Relaxation Mode",
      sanctuaryCues: [
        "Unclench your jaw and soften your gaze",
        "Drop your shoulders slowly with each exhale",
        "Let your breathing follow the gentle 5–5 rhythm",
        "Rest in stillness — nothing else needs your attention",
      ],
      relaxWaveTitle: "Relaxation Waves + Dimmed Surah Mix",
      surahLevelLabel: "Surah Ar-Rahman",
      waveLevelLabel: "Relaxation Waves",
      dimmedTag: "Dimmed",
      waveBands: [
        { hz: 2, label: "2 Hz", tag: "Delta" },
        { hz: 4, label: "4 Hz", tag: "Deep Theta" },
        { hz: 6, label: "6 Hz", tag: "Meditate" },
        { hz: 8, label: "8 Hz", tag: "Calm Alpha" },
      ],
    },
    dockTabs: {
      landscapes: "Landscapes",
      soundscapes: "Soundscapes",
      neural: "Neural Lab",
      timer: "Timer & Pomodoro",
    },
    activities: {
      "deep-work": {
        name: "Deep Work",
        tagline: "16 Hz 32nd-note beta lock",
        description:
          "Exact Woods et al. (2024) Focus protocol: 120 BPM metrical grid with phase-locked 16 Hz beta amplitude modulation confined strictly to the 200 Hz–1 kHz cochlear band.",
        citation: "Woods et al., Comms Biology 2024 (Exp. 1–4, 16 Hz AM)",
      },
      "adhd-boost": {
        name: "ADHD Focus",
        tagline: "16 Hz high AM + Pink 1/f SR",
        description:
          "Combines Woods et al. (2024) Exp. 4 high-depth 16 Hz beta modulation with calibrated Pink 1/f stochastic resonance noise (Nigg et al., JAACAP 2024, g=0.249).",
        citation: "Woods et al. 2024 + Nigg et al., JAACAP 2024 (g=0.249)",
      },
      "gamma-clarity": {
        name: "Gamma Clarity",
        tagline: "40 Hz precision gamma binding",
        description:
          "Smooth 40 Hz gamma modulation confined to 200 Hz–1 kHz (25 ms cycle) inspired by MIT GENUS auditory gamma entrainment research (Martorell et al., Cell 2019).",
        citation: "Martorell et al., Cell 2019 (40 Hz Auditory GENUS)",
      },
      "creative-flow": {
        name: "Creative Flow",
        tagline: "14 Hz SMR open ideation",
        description:
          "105 BPM grid locked to 14 Hz low-beta modulation matching frontocentral EEG phase-locking peaks with spacious harmonic phrasing.",
        citation: "Woods et al. 2024 Exp. 3 (12–16 Hz EEG PLV peaks)",
      },
      "study-reading": {
        name: "Study & Reading",
        tagline: "12 Hz low-salience comprehension",
        description:
          "90 BPM non-percussive felt keys with 12 Hz low-beta modulation and speech-band salience reduction so text comprehension stays clear.",
        citation: "Salience reduction (Kayser 2005; US Pat. 10,653,857)",
      },
      "hrv-resonance": {
        name: "HRV Resonance",
        tagline: "0.1 Hz (10s) vagal & breath sync",
        description:
          "Applies Bernardi et al. (Circulation 2009) 10-second (0.1 Hz / 6 cycles/min) acoustic phrase swells to synchronize Mayer blood-pressure waves, respiration, and HRV.",
        citation: "Bernardi et al., Circulation 2009 (0.1 Hz Mayer/HRV sync)",
        breathLabel: "5–5 HRV Coherence (0.1 Hz · 6/min)",
      },
      decompress: {
        name: "Decompress",
        tagline: "8 Hz alpha nervous reset",
        description:
          "60 BPM calm harmonic drift with 8 Hz alpha modulation to ease cognitive arousal without drowsiness.",
        citation: "Alpha 8–12 Hz cortical relaxation (Woods et al. 2024)",
        breathLabel: "4–4–4–4 Box Breathing",
      },
      meditate: {
        name: "Meditate",
        tagline: "6 Hz theta quiet stillness",
        description:
          "60 BPM spacious drones with 6 Hz theta modulation and gentle 3D spatial drift for deep contemplative stillness.",
        citation: "Theta 4–8 Hz meditative entrainment protocol",
        breathLabel: "4–7–8 Calm Breath",
      },
      recharge: {
        name: "Recharge",
        tagline: "10 Hz restorative break",
        description:
          "75 BPM warm acoustic keys locked to 10 Hz mid-alpha modulation for short breaks between focus sprints.",
        citation: "Mid-alpha 10 Hz wakeful recovery",
        breathLabel: "4–2–6 Recovery Breath",
      },
      "deep-sleep": {
        name: "Deep Sleep",
        tagline: "4.0 → 1.5 Hz slow-wave descent",
        description:
          "Implements Brain.fm's sleep descent protocol (US Patent 10,653,857): starts at 4 Hz light-theta and gradually tapers down to 1.5 Hz slow-wave delta.",
        citation: "US Patent 10,653,857 (Slow-Wave Delta 0.5–2 Hz descent)",
        breathLabel: "4–7–8 Sleep Descent",
      },
      "slow-wave-memory": {
        name: "Slow-Wave Memory",
        tagline: "0.85 Hz pink-noise sleep pulses",
        description:
          "Pairs slow-wave delta descent with ultra-soft 50 ms 1/f pink-noise paired pulses at 0.85 Hz (5 ms cosine ramps), inspired by Ngo et al. (Neuron 2013).",
        citation: "Ngo et al., Neuron 2013 (50 ms pink-noise SO doublets)",
        breathLabel: "5–5 Slow-Wave Descent (0.1 Hz)",
      },
      "power-nap": {
        name: "Power Nap",
        tagline: "Theta rest + salience wake lift",
        description:
          "Eases from 6 Hz down to 3 Hz theta rest, then increases spectral salience and lifts modulation to 10 Hz alpha in the final 90 seconds with a soft wake bell.",
        citation: "US Patent 10,653,857 (Timed nap & wake salience lift)",
        breathLabel: "4–4–6 Rest Breath",
      },
      "wind-down": {
        name: "Wind-Down",
        tagline: "8.0 → 3.5 Hz evening transition",
        description:
          "Gradually steps down from 8 Hz alpha into 3.5 Hz low-theta across your pre-sleep window with dark, low-salience felt chords.",
        citation: "US Patent 10,653,857 (Pre-sleep salience taper)",
        breathLabel: "4–7–8 Wind-Down",
      },
      "rahman-full-relax": {
        name: "Full Relaxation",
        tagline: "Sanctuary + 0.1 Hz breath & nature",
        description:
          "Immersive full-relaxation sanctuary: pure Surah Ar-Rahman recitation with guided 5–5 (0.1 Hz) breath pacer and softly breathing rain & ocean waves.",
        citation: "Surah Ar-Rahman (2021) + 0.1 Hz HRV (Circulation 2009)",
        breathLabel: "5–5 Full Relaxation Breath (0.1 Hz · 6/min)",
      },
      "rahman-pure": {
        name: "Pure Recitation",
        tagline: "Unaltered Surah Ar-Rahman",
        description:
          "Pure, unaltered recitation of Surah Ar-Rahman (Be Heaven) with zero synthetic audio or distortion.",
        citation: "J. Religion & Health (2019, 2021) · Frontal alpha & BP calm",
        breathLabel: "5–5 Serene Breath (0.1 Hz)",
      },
      "rahman-rain": {
        name: "Soft Rain",
        tagline: "Recitation + gentle forest rain",
        description:
          "Pure Surah Ar-Rahman recitation softly accompanied by gentle raindrops on woodland leaves.",
        citation: "Surah Ar-Rahman (2021) + Nature HRV (Sci. Rep. 2017)",
        breathLabel: "5–5 Serene Breath (0.1 Hz)",
      },
      "rahman-night": {
        name: "Night Stillness",
        tagline: "Recitation + calm pine breeze",
        description:
          "Tranquil evening listening pairing Surah Ar-Rahman with a gentle pine-forest night breeze.",
        citation: "Surah Ar-Rahman Recitation · Evening Tranquility",
        breathLabel: "4–7–8 Tranquil Night Breath",
      },
    },
    trackNames: {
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
      rahman: ["سُورَةُ الرَّحْمَٰن"],
    },
    soundscapes: {
      lofi: {
        name: "Lo-Fi Electronic",
        shortName: "Lo-Fi",
        description: "Warm electric keys, soft sub-bass, muted rhythmic pulse",
        textureTag: "Warm keys",
      },
      ambient: {
        name: "Atmospheric Ambient",
        shortName: "Ambient",
        description: "Lush detuned pads, slow filter swells, spacious reverb",
        textureTag: "Evolving pads",
      },
      piano: {
        name: "Felt Piano & Strings",
        shortName: "Piano",
        description: "Soft-hammer acoustic harmonics over silky bowed strings",
        textureTag: "Acoustic",
      },
      cinematic: {
        name: "Cinematic Synth",
        shortName: "Cinematic",
        description: "Analog bass foundation, crystalline arpeggios, echo drift",
        textureTag: "Structured",
      },
      organic: {
        name: "Organic Minimal",
        shortName: "Organic",
        description: "Gentle wooden kalimba plucks layered on resonant drones",
        textureTag: "Minimal",
      },
    },
    landscapes: {
      scenesLabel: "Scenes",
      clear: (n) => `Clear (${n})`,
      categories: {
        all: "All Landscapes",
        water: "Water",
        woodland: "Woodland",
        atmosphere: "Hearth & Sky",
      },
      researchNote:
        "Naturalistic parasympathetic recovery (Gould van Praag, Sci. Rep. 2017)",
      badges: { stock: "Stock HD", loading: "Loading", synth: "Synth" },
      scenes: {
        "rainy-cabin": {
          name: "Rainy Cabin",
          subtitle: "Forest Rain + Campfire",
        },
        "coastal-breeze": {
          name: "Coastal Horizon",
          subtitle: "Ocean Waves + Pine Wind",
        },
        "alpine-morning": {
          name: "Alpine Morning",
          subtitle: "Mountain River + Birds",
        },
        "midnight-storm": {
          name: "Midnight Storm",
          subtitle: "Gentle Rain + Thunder",
        },
        "starlit-meadow": {
          name: "Starlit Meadow",
          subtitle: "Night Meadow + Pine Wind",
        },
      },
      layers: {
        "forest-rain": {
          name: "Forest Rain",
          description: "Raindrops falling softly through woodland leaves",
        },
        "light-rain": {
          name: "Gentle Rain",
          description: "Steady outdoor rainfall blanket",
        },
        "ocean-waves": {
          name: "Ocean Waves",
          description: "Rolling coastal surf along the shoreline",
        },
        "mountain-river": {
          name: "Mountain River",
          description: "Flowing alpine stream & smooth water currents",
        },
        "pine-wind": {
          name: "Pine Forest Wind",
          description: "Breeze rustling through evergreen trees",
        },
        "dawn-birds": {
          name: "Forest Birds",
          description: "Calm morning woodland birdsong",
        },
        "night-crickets": {
          name: "Night Meadow",
          description: "Evening crickets under open summer sky",
        },
        campfire: {
          name: "Campfire",
          description: "Warm crackling hearth & cedar embers",
        },
        thunder: {
          name: "Distant Thunder",
          description: "Low rolling storm rumble on the horizon",
        },
        "brown-noise": {
          name: "Warm Brown Noise",
          description: "Synthesized deep low-frequency distraction mask",
        },
      },
    },
    neuralLab: {
      crossoverTitle: "3-Band Acoustic Crossover",
      offControl: "OFF · Control",
      subBass: "Sub Bass",
      steadyDry: "Steady Dry",
      amActive: "AM Active",
      entrainment: "Entrainment",
      cosineAm: (pct) => `${pct}% 0° Cosine AM`,
      bypassed: "Bypassed",
      airKeys: "Air & Keys",
      salienceSmooth: "2.4kHz Dip · Smooth",
      unfiltered: "Unfiltered",
      neuralEffectLevel: "Neural Effect Level",
      depthLabel: (pct) => `${pct}% depth`,
      levels: {
        low: {
          label: "Low",
          note: "Subtle 200Hz–1kHz modulation; transparent for reading & light work.",
        },
        medium: {
          label: "Medium",
          note: "Woods et al. (2024) standard depth; balanced cortical phase-locking.",
        },
        high: {
          label: "High",
          note: "Strong 200Hz–1kHz AM depth; tailored for ADHD / high distraction.",
        },
      },
      rateTitle: "Rate A/B (Exp. 4 + 40 Hz)",
      rateSubnote: "Identical EQ across rates.",
      rates: {
        auto: { label: "Auto", note: "Activity research target" },
        off: { label: "Off", note: "Unmodulated control (Woods Exp. 4)" },
        "8": { label: "8 Hz", note: "16th-note Alpha (Woods Exp. 4)" },
        "16": { label: "16 Hz", note: "32nd-note Beta · Best for ADHD" },
        "32": { label: "32 Hz", note: "64th-note Gamma (Woods Exp. 4)" },
        "40": { label: "40 Hz", note: "25 ms Gamma (Martorell, Cell 2019)" },
      },
      stochasticTitle: "Stochastic Resonance",
      stochasticTag: "Nigg et al. 2024 (ADHD)",
      stochasticTypes: { off: "Off", pink: "Pink 1/f", white: "White" },
      snrLabel: "Calibrated SNR level",
      warmthTitle: "Tone Warmth Filter",
      warmthCrisp: "Crisp",
      warmthWarm: "Warm",
      warmthDark: "Velvet Dark",
      warmthLeft: "Brighter harmonic presence",
      warmthRight: "Softer / dark sleep blanket",
      toggles: {
        bandLimit: {
          title: "200Hz–1kHz Band Limit",
          desc: "Confines AM to low-mid band (Woods et al. 2024).",
        },
        salience: {
          title: "Salience Reduction EQ",
          desc: "Dips 2.4 kHz vocal band (US Pat. 10,653,857).",
        },
        hrv: {
          title: "0.1 Hz HRV Swell",
          desc: "10s phrase wave syncs HRV (Bernardi, Circ. 2009).",
        },
        slowWave: {
          title: "0.85 Hz Pink Pulses",
          desc: "50 ms SO pink doublets (Ngo, Neuron 2013 open-loop).",
        },
        spatial: {
          title: "3D Spatial Drift",
          desc: "Slow stereo horizon sweep prevents ear fatigue.",
        },
        binaural: {
          title: "Binaural Headphone Layer",
          desc: "Subtle stereo L/R Δf sine alongside primary AM.",
        },
      },
    },
    timer: {
      sessionLength: "Session Length",
      infiniteFlow: "Infinite Flow",
      minutesUnit: (m) => `${m} minutes`,
      pomodoroCycleSummary: (f, b) => `${f}m Focus / ${b}m Break`,
      customPlaceholder: "Min",
      pomodoroTitle: "Pomodoro Auto-Cycle",
      pomodoroDesc: "Auto-transitions Focus → Relax breaks with a gentle chime.",
      focusMinLabel: "Focus (min)",
      breakMinLabel: "Break (min)",
      fadeOutTitle: "15s Smooth Fade-Out",
      fadeOutDesc: "Tapers audio smoothly to silence when your timer ends.",
    },
    modal: {
      presetsTab: "Presets",
      statsTab: "Stats",
      researchTab: "Research & Keys",
      presetPlaceholder: "Name current mix (e.g. Deep Code + Rainy Cabin)",
      saveMix: "Save Mix",
      noPresetsTitle: "No saved presets yet",
      noPresetsDesc:
        "Dial in your favorite state, soundscape, neural depth, and stock landscape layers, then save them for instant recall.",
      load: "Load",
      todayLabel: (st) => `Today · ${st}`,
      recentSessions: (n) => `Recent Sessions (${n})`,
      clearLog: "Clear log",
      noSessionsTitle: "No sessions recorded yet",
      noSessionsDesc:
        "Sessions lasting at least 1 minute are tracked automatically when completed or paused.",
      researchHeading: "Peer-Reviewed Neuroscience Built Into Sa'jaa (سَجَى)",
      studiesBadge: "7 STUDIES",
      studies: [
        {
          title: "1. Band-Limited 16 Hz Beta AM · Woods et al., Communications Biology (2024)",
          meta: "PMC11499863 · NSF #1720698 · US Pat. 11,957,467",
          body: "3-band crossover confines 0°-phase cosine AM strictly to 200 Hz–1 kHz locked to a 120 BPM 32nd-note grid. Produced Cohen's d = 3.74 EEG phase-locking, executive/salience fMRI activation, and superior sustained attention for high-ADHD listeners (p = 0.048).",
        },
        {
          title: "2. 0.1 Hz HRV Cardiovascular Resonance · Bernardi et al., Circulation (2009)",
          meta: "PMID 19569263 · American Heart Association",
          body: "10-second acoustic phrase swells (0.10 Hz / 6 cycles/min) naturally synchronize Mayer blood-pressure waves, respiration, and heart-rate variability for parasympathetic balance.",
        },
        {
          title: "3. Slow-Wave Sleep Pink-Noise Pulses · Ngo et al., Neuron (2013)",
          meta: "PMID 23583623 · Born Lab · US Pat. 10,653,857",
          body: "Paired 50 ms 1/f pink-noise bursts (5 ms cosine ramps) at ~0.85 Hz + 2.5 s pause enhanced slow-wave oscillations and memory in closed-loop sleep EEG; Sa'jaa provides a gentle open-loop acoustic adaptation alongside delta descent & 2.4 kHz salience dip.",
        },
        {
          title: "4. Stochastic Resonance for ADHD · Nigg et al., JAACAP Meta-Analysis (2024)",
          meta: "PMC11283987 · k=13, N=335",
          body: "Calibrated Pink 1/f and White noise yielded a significant task-performance gain for ADHD and high-inattention listeners (g = 0.249, p < 0.0001), while remaining optional for neurotypical listeners.",
        },
        {
          title: "5. 40 Hz Auditory Gamma Entrainment · Martorell et al., Cell (2019)",
          meta: "PMC6774262 · MIT Picower Institute (GENUS)",
          body: "25 ms (40 Hz) rhythmic auditory stimulation synchronizes cortical gamma oscillations; Sa'jaa offers a comfortable band-limited 40 Hz Gamma Clarity mode (human clinical trials ongoing).",
        },
        {
          title: "6. Naturalistic Soundscapes & Autonomic Recovery · Gould van Praag et al., Scientific Reports (2017)",
          meta: "PMID 28345604 · Nature Portfolio",
          body: "Natural landscapes (rain, water, woodland) increased high-frequency HRV parasympathetic recovery and shifted default-mode connectivity toward outward attentional focus.",
        },
        {
          title: "7. Heart & Brain Modulation by Surah Ar-Rahman · Journal of Religion and Health (2019, 2021)",
          meta: "PMID 28900859 · DOI 10.1007/s10943-021-01431-2 · Springer Nature",
          body: "Clinical studies in Pakistan observed significant reductions in systolic blood pressure, increased frontal alpha EEG power (Fp2), modulated heartbeat-evoked potentials, and reduced distress when listening to Surah Ar-Rahman recitation.",
        },
      ],
      shortcutsHeading: "Keyboard Shortcuts",
      shortcuts: [
        ["Space", "Play / Pause"],
        ["N", "New musical variation"],
        ["M", "Mute / Unmute"],
        ["1 / 2 / 3 / 4", "Focus / Relax / Sleep / Rahman"],
        ["F", "Toggle Zen Cinema Mode"],
        ["Esc", "Close / Exit Zen"],
      ],
    },
    toasts: {
      newVariation: "Generated new musical variation",
      savedPreset: (n) => `Saved preset "${n}"`,
      loadedPreset: (n) => `Loaded "${n}"`,
      landscapeScene: (n, s) => `Landscape scene: ${n} (${s})`,
      pomodoroEnabled: (f, b) => `Pomodoro enabled (${f}m Focus / ${b}m Break)`,
      pomodoroBreakStart: (c, b) => `Focus block #${c} complete · Starting ${b}m break`,
      pomodoroFocusStart: (c) => `Break finished · Starting Focus block #${c}`,
      powerNapDone: "Power Nap complete · Time to wake refreshed",
      sleepDone: "Sleep session complete · Audio faded out gently",
      sessionDone: (a) => `${a} session complete`,
    },
    footer: {
      left: "Sa'jaa (سَجَى) · 6 peer-reviewed acoustic protocols · Stock HD landscapes",
      right: "Space Play · N New Track · 1/2/3 State · F Zen",
    },
  },

  // =========================================================================
  // ARABIC (العربية — Middle East / GCC / MENA)
  // =========================================================================
  ar: {
    brandName: "سَجَى",
    brandSubtitle: "صوتيات عصبية للتركيز والسكينة والنوم",
    docTitleIdle: "سَجَى — صوتيات عصبية للتركيز والاسترخاء والنوم",
    states: {
      focus: { label: "تركيز", subtitle: "انتباه عميق وتدفق متواصل" },
      relax: { label: "استرخاء", subtitle: "تهدئة الأعصاب واستعادة التوازن" },
      sleep: { label: "نوم", subtitle: "تدرج هادئ نحو النوم العميق" },
      rahman: { label: "سورة الرحمن", subtitle: "تلاوة قرآنية صافية للطمأنينة" },
    },
    header: {
      presets: "المحفوظات",
      todayTooltip: "إحصائيات الاستماع اليوم",
      researchTooltip: "الأبحاث العلمية واختصارات لوحة المفاتيح",
      zenEnter: "وضع السكينة الكامل",
      zenExit: "إنهاء وضع السكينة",
    },
    visualizer: {
      live: "مباشر",
      ready: "جاهز",
      controlLabel: "مقارنة دون تضمين (0 Hz)",
      modes: {
        wave: "هالة",
        pulse: "طيف",
        breath: "تنفس",
        still: "موجة",
      },
      breathPhases: {
        inhale: "شهيق",
        hold: "حبس",
        exhale: "زفير",
        rest: "راحة",
      },
    },
    player: {
      startSession: "ابدأ الجلسة",
      pause: "إيقاف مؤقت",
      newTrack: "مقطع جديد",
      saveMix: "حفظ المزيج",
      resetTimer: "إعادة المؤقت",
      pomodoro: "بومودورو",
      pomodoroFocus: (c) => `جلسة تركيز #${c}`,
      pomodoroBreak: (c) => `استراحة #${c}`,
      powerNapStages: {
        wake: "إيقاظ تدريجي لطيف",
        descent: "دخول هادئ للراحة",
        rest: "استعادة عميقة بموجات ثيتا",
      },
      scienceLink: "الأبحاث وبراءات الاختراع ←",
      variationShort: "تنويع",
      hrvBadge: "موجة نبض 0.1 Hz",
      slowWaveBadge: "نبضات وردية 0.85 Hz",
      pinkSrBadge: "ضوضاء وردية 1/f",
      whiteSrBadge: "ضوضاء بيضاء",
      loopRecitation: "تكرار السورة",
      restartRecitation: "إعادة من البداية",
      surahSubtitle: "سورة الرحمن (تلاوة صافية · السورة 55)",
      surahRefrain: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
      fullRelaxEnter: "وضع الاسترخاء الكامل",
      fullRelaxExit: "إنهاء الاسترخاء الكامل",
      sanctuaryCues: [
        "أرخِ كتفيك واترك التوتر يتلاشى مع كل زفير",
        "تنفّس ببطء وعمق على إيقاع السكينة 5–5",
        "أغلق عينيك وتدبّر الآيات بطمأنينة وهدوء",
        "دع قلبك يسكن — هذه اللحظة مخصصة لراحتك فقط",
      ],
      relaxWaveTitle: "موجات الاسترخاء + تلاوة خافتة",
      surahLevelLabel: "صوت سورة الرحمن",
      waveLevelLabel: "موجات الاسترخاء",
      dimmedTag: "خافت",
      waveBands: [
        { hz: 2, label: "2 Hz", tag: "دلتا" },
        { hz: 4, label: "4 Hz", tag: "ثيتا عميق" },
        { hz: 6, label: "6 Hz", tag: "تأمل" },
        { hz: 8, label: "8 Hz", tag: "ألفا هادئ" },
      ],
    },
    dockTabs: {
      landscapes: "أصوات الطبيعة",
      soundscapes: "الأنماط الصوتية",
      neural: "المختبر العصبي",
      timer: "المؤقت وبومودورو",
    },
    activities: {
      "deep-work": {
        name: "عمل عميق",
        tagline: "تركيز بيتا 16 هرتز متزامن",
        description:
          "بروتوكول Woods 2024 الدقيق للتركيز: إيقاع 120 نبضة مع تضمين سعة بمعدل 16 هرتز محصور في النطاق 200 هرتز – 1 كيلوهرتز لتعزيز الانتباه المستدام.",
        citation: "Woods et al. · مجلة Communications Biology 2024 (16 Hz AM)",
      },
      "adhd-boost": {
        name: "تركيز فائق (ADHD)",
        tagline: "عمق عالٍ 16 هرتز + ضوضاء وردية",
        description:
          "يجمع بين تضمين 16 هرتز بعمق عالٍ (Woods 2024) والضوضاء الوردية المعايرة 1/f لتقوية التركيز لدى ذوي تشتت الانتباه (تحليل Nigg 2024 الشامل).",
        citation: "Woods 2024 + Nigg et al., JAACAP 2024 (g=0.249)",
      },
      "gamma-clarity": {
        name: "صفاء غاما",
        tagline: "تحفيز غاما 40 هرتز للوضوح الذهني",
        description:
          "تضمين سلس بمعدل 40 هرتز (دورة 25 مللي ثانية) محصور ضمن 200 هرتز–1 كيلوهرتز مستلهم من أبحاث معهد MIT للتحفيز السمعي بموجات غاما.",
        citation: "Martorell et al., Cell 2019 (تحفيز غاما السمعي 40 Hz)",
      },
      "creative-flow": {
        name: "تدفق إبداعي",
        tagline: "موجات بيتا الهادئة 14 هرتز",
        description:
          "إيقاع 105 نبضة متزامن مع 14 هرتز لمساحة ذهنية رحبة مناسبة للكتابة والتصميم وحل المشكلات الإبداعية.",
        citation: "Woods et al. 2024 (قمم التزامن الدماغي 12–16 Hz)",
      },
      "study-reading": {
        name: "الدراسة والقراءة",
        tagline: "12 هرتز دون إيقاع مشتّت",
        description:
          "بيانو دافئ خالٍ من الإيقاعات الحادة مع تضمين 12 هرتز وخفض ترددات الكلام لتبقى القراءة والحفظ بصفاء تام.",
        citation: "خفض البروز السمعي (براءة الاختراع US 10,653,857)",
      },
      "hrv-resonance": {
        name: "توازن النبض",
        tagline: "موجات 0.1 هرتز لتناغم القلب والتنفس",
        description:
          "يطبّق دراسة Bernardi (مجلة Circulation 2009) بتموجات صوتية كل 10 ثوانٍ (6 دورات/دقيقة) لمزامنة التنفس وتقلب معدل ضربات القلب وتنشيط العصب الحائر.",
        citation: "Bernardi et al., Circulation 2009 (تناغم 0.1 Hz)",
        breathLabel: "تنفس التناغم القلبي 5–5 (6 دورات/دقيقة)",
      },
      decompress: {
        name: "تصفية الذهن",
        tagline: "موجات ألفا 8 هرتز للهدوء",
        description:
          "تناغم صوتي هادئ بمعدل 8 هرتز يخفف التوتر الذهني بعد ساعات العمل الطويلة دون التسبب بالنعاس.",
        citation: "استرخاء موجات ألفا 8–12 Hz (Woods 2024)",
        breathLabel: "تنفس الصندوق 4–4–4–4",
      },
      meditate: {
        name: "تأمل وسكينة",
        tagline: "موجات ثيتا 6 هرتز للخشوع والهدوء",
        description:
          "طبقات صوتية رحبة بمعدل 6 هرتز مع حركة مكانية ثلاثية الأبعاد لطيفة لحضور ذهني عميق.",
        citation: "بروتوكول موجات ثيتا 4–8 Hz للتأمل",
        breathLabel: "تنفس السكينة 4–7–8",
      },
      recharge: {
        name: "استراحة سريعة",
        tagline: "ألفا 10 هرتز لاستعادة النشاط",
        description:
          "نغمات دافئة متزامنة مع 10 هرتز مصممة لاستراحات 5 إلى 15 دقيقة بين فترات العمل العميق.",
        citation: "استعادة النشاط بموجات ألفا الوسطى 10 Hz",
        breathLabel: "تنفس الانتعاش 4–2–6",
      },
      "deep-sleep": {
        name: "نوم عميق",
        tagline: "هبوط تدريجي 4.0 ← 1.5 هرتز دلتا",
        description:
          "يطبق بروتوكول الهبوط للنوم العميق (US Patent 10,653,857): يبدأ عند 4 هرتز وينحدر بلطف إلى 1.5 هرتز لموجات دلتا البطيئة.",
        citation: "براءة US 10,653,857 (الهبوط لموجات دلتا 0.5–2 Hz)",
        breathLabel: "تنفس النوم الهادئ 4–7–8",
      },
      "slow-wave-memory": {
        name: "الموجات البطيئة",
        tagline: "نبضات وردية 0.85 هرتز لعمق النوم",
        description:
          "يمزج هبوط دلتا مع نبضات ضوضاء وردية بالغة النعومة (50 مللي ثانية بمعدل 0.85 هرتز)، مستوحاة من دراسة Ngo في مجلة Neuron 2013 لتقوية النوم البطيء والذاكرة.",
        citation: "Ngo et al., Neuron 2013 (نبضات الموجات البطيئة 50 ms)",
        breathLabel: "تنفس الهبوط الهادئ 5–5",
      },
      "power-nap": {
        name: "قيلولة سريعة",
        tagline: "راحة ثيتا مع إيقاظ لطيف",
        description:
          "يأخذك من 6 إلى 3 هرتز لراحة عميقة ثم يرفع الإشراق الصوتي إلى 10 هرتز ألفا في آخر 90 ثانية مع جرس إيقاظ هادئ.",
        citation: "براءة US 10,653,857 (قيلولة مؤقتة وإيقاظ تدريجي)",
        breathLabel: "تنفس القيلولة 4–4–6",
      },
      "wind-down": {
        name: "تهدئة قبل النوم",
        tagline: "تدرج مسائي 8.0 ← 3.5 هرتز",
        description:
          "انتقال تدريجي من ألفا 8 هرتز إلى ثيتا 3.5 هرتز لتهدئة الأفكار المتسارعة قبل الخلود للنوم.",
        citation: "براءة US 10,653,857 (تهدئة ما قبل النوم)",
        breathLabel: "تنفس ما قبل النوم 4–7–8",
      },
      "rahman-full-relax": {
        name: "استرخاء كامل",
        tagline: "سكون شامل مع تنفس 0.1 هرتز والطبيعة",
        description:
          "وضع الاسترخاء الكامل: تلاوة سورة الرحمن الصافية مع مرشد التنفس 5–5 (0.1 هرتز) وتموّج هادئ للمطر وأمواج البحر دون أي تشتيت.",
        citation: "سورة الرحمن (2021) + تناغم القلب 0.1 Hz (Circulation 2009)",
        breathLabel: "تنفس الاسترخاء الكامل 5–5 (0.1 Hz)",
      },
      "rahman-pure": {
        name: "تلاوة صافية",
        tagline: "سورة الرحمن دون أي مؤثرات",
        description:
          "تلاوة صافية ونقية لسورة الرحمن دون أي موسيقى أو تعديل صوتي للسكينة والطمأنينة القلبية.",
        citation: "مجلة Religion & Health (2019، 2021) · ألفا الدماغ وتهدئة النبض",
        breathLabel: "تنفس السكينة 5–5",
      },
      "rahman-rain": {
        name: "مع مطر هادئ",
        tagline: "التلاوة مع صوت مطر خفيف",
        description:
          "تلاوة سورة الرحمن الصافية مصحوبة بصوت مطر غابة خفيف يبعث على الهدوء والتدبر.",
        citation: "سورة الرحمن (2021) + استشفاء الطبيعة (2017)",
        breathLabel: "تنفس السكينة 5–5",
      },
      "rahman-night": {
        name: "سكون الليل",
        tagline: "التلاوة مع نسيم الليل الهادئ",
        description:
          "أجواء مسائية هادئة تجمع تلاوة سورة الرحمن بنسيم غابة خفيف قبل النوم.",
        citation: "تلاوة سورة الرحمن · طمأنينة المساء",
        breathLabel: "تنفس الليل الهادئ 4–7–8",
      },
    },
    trackNames: {
      focus: [
        "أفق السكينة",
        "مسار النور",
        "تيار هادئ",
        "بناء الزجاج",
        "توازن الفكر",
        "صفاء الأفق",
        "نسق الإتقان",
        "مدار الوضوح",
      ],
      relax: [
        "ماء ساكن",
        "ظل الأرز",
        "أفق مخملي",
        "فناء الهدوء",
        "نسيم لطيف",
        "ضوء المرفأ",
        "سكون الواحة",
        "صفاء المساء",
      ],
      sleep: [
        "مدّ منتصف الليل",
        "فانوس السكون",
        "سجى الليل",
        "مدار بطيء",
        "مرج الظلال",
        "نور القمر",
        "خليج الصمت",
        "سُبات عميق",
      ],
      rahman: ["سُورَةُ الرَّحْمَٰن"],
    },
    soundscapes: {
      lofi: {
        name: "لو-فاي إلكتروني",
        shortName: "لو-فاي",
        description: "مفاتيح كهربائية دافئة وإيقاع خافت يحافظ على النسق",
        textureTag: "دافئ",
      },
      ambient: {
        name: "أجواء سحابية",
        shortName: "سحابي",
        description: "طبقات صوتية غنية تتطور ببطء مع صدى رحب",
        textureTag: "متدرج",
      },
      piano: {
        name: "بيانو ناعم وأوتار",
        shortName: "بيانو",
        description: "لمسات بيانو حريرية ممزوجة بأوتار دافئة",
        textureTag: "أكوستيك",
      },
      cinematic: {
        name: "سينث سينمائي",
        shortName: "سينمائي",
        description: "عمق صوتي منظم وتتابعات ناعمة للتركيز العالي",
        textureTag: "منظم",
      },
      organic: {
        name: "عضوي هادئ",
        shortName: "عضوي",
        description: "نقرات خشبية لطيفة فوق خلفية صوتية متناغمة",
        textureTag: "بسيط",
      },
    },
    landscapes: {
      scenesLabel: "مشاهد جاهزة",
      clear: (n) => `مسح (${n})`,
      categories: {
        all: "كل الأصوات",
        water: "مياه وأمطار",
        woodland: "غابات ورياح",
        atmosphere: "موقد وسماء",
      },
      researchNote:
        "أصوات الطبيعة تعزز الاسترخاء العصبي اللاودي (Gould van Praag 2017)",
      badges: { stock: "تسجيل طبيعي", loading: "جاري التحميل", synth: "مولّد" },
      scenes: {
        "rainy-cabin": {
          name: "كوخ ممطر",
          subtitle: "مطر الغابة + نار الموقد",
        },
        "coastal-breeze": {
          name: "أفق البحر",
          subtitle: "أمواج البحر + ريح الصنوبر",
        },
        "alpine-morning": {
          name: "صباح الجبال",
          subtitle: "نهر جبلي + عصافير الصباح",
        },
        "midnight-storm": {
          name: "عاصفة ليلية",
          subtitle: "مطر هادئ + رعد بعيد",
        },
        "starlit-meadow": {
          name: "مرج النجوم",
          subtitle: "سكون الليل + ريح الصنوبر",
        },
      },
      layers: {
        "forest-rain": {
          name: "مطر الغابة",
          description: "قطرات المطر تتساقط بلطف على أوراق الشجر",
        },
        "light-rain": {
          name: "مطر هادئ",
          description: "هطول مطر متواصل ومريح للسمع",
        },
        "ocean-waves": {
          name: "أمواج البحر",
          description: "تتابع هادئ لأمواج الشاطئ",
        },
        "mountain-river": {
          name: "نهر جبلي",
          description: "خرير جدول مائي عذب وسط الجبال",
        },
        "pine-wind": {
          name: "ريح الصنوبر",
          description: "حفيف النسيم بين أشجار الصنوبر",
        },
        "dawn-birds": {
          name: "عصافير الفجر",
          description: "زقزقة هادئة لطيور الصباح",
        },
        "night-crickets": {
          name: "سكون الليل",
          description: "أصوات الليل الهادئة في السهول المفتوحة",
        },
        campfire: {
          name: "نار الموقد",
          description: "طقطقة حطب دافئة تبعث على الطمأنينة",
        },
        thunder: {
          name: "رعد بعيد",
          description: "هدير رعد منخفض وهادئ في الأفق",
        },
        "brown-noise": {
          name: "ضوضاء بنية دافئة",
          description: "عزل صوتي عميق لحجب الضوضاء المحيطة",
        },
      },
    },
    neuralLab: {
      crossoverTitle: "توزيع الترددات الثلاثي",
      offControl: "إيقاف · مقارنة",
      subBass: "الجهير العميق",
      steadyDry: "ثابت دون تضمين",
      amActive: "تضمين مفعّل",
      entrainment: "نطاق التحفيز",
      cosineAm: (pct) => `تضمين جيب تمام ${pct}%`,
      bypassed: "متجاوز",
      airKeys: "الترددات العليا",
      salienceSmooth: "خفض 2.4 kHz · ناعم",
      unfiltered: "دون تصفية",
      neuralEffectLevel: "شدة التأثير العصبي",
      depthLabel: (pct) => `عمق ${pct}%`,
      levels: {
        low: {
          label: "خفيف",
          note: "تضمين لطيف ضمن 200Hz–1kHz مناسب للقراءة والعمل الهادئ.",
        },
        medium: {
          label: "متوسط",
          note: "المعيار البحثي في دراسة Woods 2024 لتزامن قشري متوازن.",
        },
        high: {
          label: "قوي",
          note: "تضمين عميق وواضح مثالي لحالات التشتت العالي أو ADHD.",
        },
      },
      rateTitle: "تبديل التردد (تجربة 4 + 40 Hz)",
      rateSubnote: "نفس التوازن الصوتي بدقة عبر كل الترددات.",
      rates: {
        auto: { label: "تلقائي", note: "التردد البحثي للنشاط الحالي" },
        off: { label: "إيقاف", note: "مسار مقارنة دون تضمين" },
        "8": { label: "8 Hz", note: "موجات ألفا (16th-note)" },
        "16": { label: "16 Hz", note: "موجات بيتا · الأفضل للتركيز وADHD" },
        "32": { label: "32 Hz", note: "موجات غاما منخفضة" },
        "40": { label: "40 Hz", note: "غاما 25 مللي ثانية (دراسة MIT)" },
      },
      stochasticTitle: "الرنين العشوائي (ضوضاء معايرة)",
      stochasticTag: "تحليل Nigg 2024 (ADHD)",
      stochasticTypes: { off: "إيقاف", pink: "وردي 1/f", white: "أبيض" },
      snrLabel: "مستوى الضوضاء المعاير",
      warmthTitle: "دفء ونعومة الصوت",
      warmthCrisp: "واضح",
      warmthWarm: "دافئ",
      warmthDark: "عميق للنوم",
      warmthLeft: "وضوح أعلى للترددات",
      warmthRight: "نعومة وعمق أكبر",
      toggles: {
        bandLimit: {
          title: "حصر النطاق 200Hz–1kHz",
          desc: "يحصر التضمين في الترددات الوسطى ليبقى الصوت مريحاً.",
        },
        salience: {
          title: "خفض البروز السمعي",
          desc: "يخفف نطاق الكلام 2.4 kHz لعدم تشتيت الذهن.",
        },
        hrv: {
          title: "موجة النبض 0.1 Hz",
          desc: "تموج كل 10 ثوانٍ لمزامنة القلب والتنفس (Bernardi 2009).",
        },
        slowWave: {
          title: "نبضات النوم الوردية 0.85 Hz",
          desc: "نبضات مزدوجة 50 ms لتعميق النوم البطيء (Ngo 2013).",
        },
        spatial: {
          title: "حركة مكانية ثلاثية الأبعاد",
          desc: "انسياب صوتي بطيء يمنع إرهاق الأذن.",
        },
        binaural: {
          title: "طبقة ثنائية الأذن (للسماعات)",
          desc: "فرق ترددي خفيف بين الأذنين بجانب التضمين الأساسي.",
        },
      },
    },
    timer: {
      sessionLength: "مدة الجلسة",
      infiniteFlow: "مستمر دون توقف",
      minutesUnit: (m) => `${m} دقيقة`,
      pomodoroCycleSummary: (f, b) => `${f} د تركيز / ${b} د استراحة`,
      customPlaceholder: "دقيقة",
      pomodoroTitle: "دورة بومودورو التلقائية",
      pomodoroDesc: "ينتقل تلقائياً من صوتيات التركيز إلى الاسترخاء مع جرس هادئ.",
      focusMinLabel: "التركيز (د)",
      breakMinLabel: "الاستراحة (د)",
      fadeOutTitle: "تلاشي هادئ (15 ثانية)",
      fadeOutDesc: "ينخفض الصوت تدريجياً إلى الصمت عند انتهاء المؤقت.",
    },
    modal: {
      presetsTab: "المحفوظات",
      statsTab: "الإحصائيات",
      researchTab: "الأبحاث والاختصارات",
      presetPlaceholder: "اسم المزيج (مثال: عمل صباحي + كوخ ممطر)",
      saveMix: "حفظ المزيج",
      noPresetsTitle: "لا توجد توليفات محفوظة بعد",
      noPresetsDesc:
        "اختر وضعك المفضل والنمط الصوتي وأصوات الطبيعة ثم احفظها هنا لاسترجاعها بضغطة واحدة.",
      load: "تشغيل",
      todayLabel: (st) => `اليوم · ${st}`,
      recentSessions: (n) => `الجلسات الأخيرة (${n})`,
      clearLog: "مسح السجل",
      noSessionsTitle: "لم تُسجّل جلسات بعد",
      noSessionsDesc:
        "تُحفظ الجلسات التي تستمر دقيقة واحدة على الأقل تلقائياً عند الإكمال أو الإيقاف.",
      researchHeading: "الأبحاث العلمية المحكّمة المدمجة في سَجَى",
      studiesBadge: "7 دراسات",
      studies: [
        {
          title: "1. التضمين السمعي السريع 16 هرتز · Woods وآخرون، Communications Biology (2024)",
          meta: "PMC11499863 · منحة NSF #1720698 · براءة US 11,957,467",
          body: "تقسيم ثلاثي يحصر التضمين ضمن 200 هرتز–1 كيلوهرتز متزامناً مع 120 نبضة/دقيقة. أظهر تزامناً دماغياً قوياً (Cohen's d = 3.74) وتحسناً ملحوظاً في الانتباه لذوي أعراض ADHD (p = 0.048).",
        },
        {
          title: "2. تناغم القلب والتنفس 0.1 هرتز · Bernardi وآخرون، Circulation (2009)",
          meta: "PMID 19569263 · جمعية القلب الأمريكية",
          body: "العبارات الصوتية ذات الدورة 10 ثوانٍ (0.10 هرتز / 6 دورات في الدقيقة) تزامن موجات ضغط الدم والتنفس وتقلب معدل ضربات القلب لتعزيز الهدوء الفسيولوجي.",
        },
        {
          title: "3. نبضات النوم العميق بالضوضاء الوردية · Ngo وآخرون، Neuron (2013)",
          meta: "PMID 23583623 · مختبر Born · براءة US 10,653,857",
          body: "نبضات مزدوجة من الضوضاء الوردية (50 مللي ثانية بمعدل 0.85 هرتز مع وقفة 2.5 ثانية) عززت موجات النوم البطيئة وتثبيت الذاكرة؛ يقدم سَجَى محاكاة سمعية ناعمة مدمجة مع الهبوط لموجات دلتا.",
        },
        {
          title: "4. الرنين العشوائي للانتباه وADHD · تحليل Nigg وآخرون، JAACAP (2024)",
          meta: "PMC11283987 · 13 دراسة، 335 مشاركاً",
          body: "الضوضاء الوردية 1/f والبيضاء المعايرة حسّنت أداء المهام لدى ذوي تشتت الانتباه بدرجة دالة إحصائياً (g = 0.249, p < 0.0001)، وتبقى اختيارية لغيرهم.",
        },
        {
          title: "5. تحفيز موجات غاما 40 هرتز · Martorell وآخرون، Cell (2019)",
          meta: "PMC6774262 · معهد MIT (تقنية GENUS)",
          body: "التحفيز السمعي الإيقاعي عند 40 هرتز (كل 25 مللي ثانية) يحفز تزامن موجات غاما القشرية؛ ويوفره سَجَى بصيغة موسيقية مريحة ضمن النطاق الوسطي.",
        },
        {
          title: "6. أصوات الطبيعة والاستشفاء العصبي · Gould van Praag وآخرون، Scientific Reports (2017)",
          meta: "PMID 28345604 · مجموعة Nature",
          body: "الاستماع إلى البيئات الطبيعية (المطر والماء والغابة) رفع مؤشرات الجهاز العصبي اللاودي وحسّن توجيه الانتباه الخارجي.",
        },
        {
          title: "7. تأثير تلاوة سورة الرحمن على القلب والدماغ · Journal of Religion and Health (2019، 2021)",
          meta: "PMID 28900859 · DOI 10.1007/s10943-021-01431-2 · Springer Nature",
          body: "أظهرت دراسات سريرية انخفاضاً دالاً في ضغط الدم الانقباضي وزيادة موجات ألفا الجبهية وتهدئة التوتر عند الاستماع لتلاوة سورة الرحمن.",
        },
      ],
      shortcutsHeading: "اختصارات لوحة المفاتيح",
      shortcuts: [
        ["Space", "تشغيل / إيقاف مؤقت"],
        ["N", "توليد مقطع موسيقي جديد"],
        ["M", "كتم / إلغاء الكتم"],
        ["1 / 2 / 3 / 4", "تركيز / استرخاء / نوم / سورة الرحمن"],
        ["F", "تبديل وضع السكينة الكامل"],
        ["Esc", "إغلاق النافذة"],
      ],
    },
    toasts: {
      newVariation: "تم توليد تنويع موسيقي جديد",
      savedPreset: (n) => `تم حفظ المزيج "${n}"`,
      loadedPreset: (n) => `تم تحميل "${n}"`,
      landscapeScene: (n, s) => `مشهد الطبيعة: ${n} (${s})`,
      pomodoroEnabled: (f, b) => `تم تفعيل بومودورو (${f} د تركيز / ${b} د استراحة)`,
      pomodoroBreakStart: (c, b) => `انتهت جلسة التركيز #${c} · بدء استراحة ${b} د`,
      pomodoroFocusStart: (c) => `انتهت الاستراحة · بدء جلسة التركيز #${c}`,
      powerNapDone: "انتهت القيلولة · وقت الاستيقاظ بنشاط",
      sleepDone: "انتهت جلسة النوم · تلاشي الصوت بلطف",
      sessionDone: (a) => `اكتملت جلسة ${a}`,
    },
    footer: {
      left: "سَجَى (Sa'jaa) · 6 بروتوكولات علمية محكّمة · أصوات طبيعة عالية الجودة",
      right: "Space تشغيل · N مقطع جديد · 1/2/3 الحالة · F سكينة",
    },
  },

  // =========================================================================
  // URDU (اردو — Pakistan & Urdu-speaking market, authentic Nastaliq)
  // =========================================================================
  ur: {
    brandName: "سَجَى",
    brandSubtitle: "توجہ، سکون اور گہری نیند کی سائنسی آوازیں",
    docTitleIdle: "سَجَى — توجہ، سکون اور نیند کی سائنسی آڈیو",
    states: {
      focus: { label: "توجہ", subtitle: "گہرا ارتکاز اور مسلسل روانی" },
      relax: { label: "سکون", subtitle: "اعصابی راحت اور ذہنی توازن" },
      sleep: { label: "نیند", subtitle: "گہری اور پرسکون نیند کا سفر" },
      rahman: { label: "سورۃ الرحمٰن", subtitle: "خالص تلاوت اور قلبی سکون" },
    },
    header: {
      presets: "محفوظ سیٹنگز",
      todayTooltip: "آج کے سننے کا ریکارڈ",
      researchTooltip: "سائنسی تحقیق اور کی بورڈ شارٹ کٹس",
      zenEnter: "مکمل سکون موڈ",
      zenExit: "سکون موڈ بند کریں",
    },
    visualizer: {
      live: "جاری",
      ready: "تیار",
      controlLabel: "بغیر ماڈیولیشن (0 Hz)",
      modes: {
        wave: "ہالہ",
        pulse: "طیف",
        breath: "سانس",
        still: "لہر",
      },
      breathPhases: {
        inhale: "سانس اندر",
        hold: "روکیں",
        exhale: "سانس باہر",
        rest: "وقفہ",
      },
    },
    player: {
      startSession: "سیشن شروع کریں",
      pause: "توقف",
      newTrack: "نیا انداز",
      saveMix: "محفوظ کریں",
      resetTimer: "ٹائمر ری سیٹ کریں",
      pomodoro: "پومودورو",
      pomodoroFocus: (c) => `توجہ سیشن #${c}`,
      pomodoroBreak: (c) => `وقفہ #${c}`,
      powerNapStages: {
        wake: "نرم بیداری",
        descent: "پرسکون آغاز",
        rest: "تھیٹا گہرا آرام",
      },
      scienceLink: "سائنسی تحقیق اور پیٹنٹس ←",
      variationShort: "انداز",
      hrvBadge: "0.1 Hz دل کی لہر",
      slowWaveBadge: "0.85 Hz پنک پلسز",
      pinkSrBadge: "پنک 1/f نوائز",
      whiteSrBadge: "وائٹ نوائز",
      loopRecitation: "سورت دہرائیں",
      restartRecitation: "شروع سے سنیں",
      surahSubtitle: "سورۃ الرحمٰن (خالص تلاوت · سورت 55)",
      surahRefrain: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
      fullRelaxEnter: "مکمل سکون موڈ",
      fullRelaxExit: "سکون موڈ بند کریں",
      sanctuaryCues: [
        "اپنے کندھے ڈھیلے چھوڑیں اور ہر سانس کے ساتھ تھکاوٹ نکالیں",
        "آہستگی سے 5–5 کی پرسکون لہر کے ساتھ سانس لیں",
        "آنکھیں بند کر کے آیات کی ٹھنڈک اور سکون محسوس کریں",
        "اس لمحے میں صرف راحت ہے — باقی سب فکریں چھوڑ دیں",
      ],
      relaxWaveTitle: "سکون کی لہریں + مدھم سورۃ الرحمٰن",
      surahLevelLabel: "سورۃ الرحمٰن کی آواز",
      waveLevelLabel: "سکون کی لہریں",
      dimmedTag: "مدھم",
      waveBands: [
        { hz: 2, label: "2 Hz", tag: "ڈیلٹا" },
        { hz: 4, label: "4 Hz", tag: "گہرا تھیٹا" },
        { hz: 6, label: "6 Hz", tag: "مراقبہ" },
        { hz: 8, label: "8 Hz", tag: "الفا سکون" },
      ],
    },
    dockTabs: {
      landscapes: "قدرتی مناظر",
      soundscapes: "موسیقی کے انداز",
      neural: "نیورل لیب",
      timer: "ٹائمر اور پومودورو",
    },
    activities: {
      "deep-work": {
        name: "گہرا کام",
        tagline: "16 ہرٹز بیٹا ارتکاز",
        description:
          "Woods 2024 کا مستند فوکس پروٹوکول: 120 BPM ردھم کے ساتھ 16 ہرٹز بیٹا ماڈیولیشن جو صرف 200Hz–1kHz بینڈ میں مرکوز رہتی ہے تاکہ توجہ برقرار رہے۔",
        citation: "Woods et al. · Communications Biology 2024 (16 Hz AM)",
      },
      "adhd-boost": {
        name: "خصوصی توجہ (ADHD)",
        tagline: "گہرا 16 ہرٹز + پنک نوائز",
        description:
          "Woods 2024 کی ہائی-ڈیپتھ 16 ہرٹز بیٹا لہروں اور Nigg 2024 کی تحقیق کے مطابق پنک 1/f نوائز کا امتزاج، جو ADHD اور توجہ کی کمی میں خاص طور پر مددگار ہے۔",
        citation: "Woods 2024 + Nigg et al., JAACAP 2024 (g=0.249)",
      },
      "gamma-clarity": {
        name: "گیما وضاحت",
        tagline: "40 ہرٹز ذہنی تیزی اور یادداشت",
        description:
          "MIT کی GENUS تحقیق (Martorell 2019) سے متاثر 40 ہرٹز گیما ماڈیولیشن، جو 200Hz–1kHz میں نرم انداز سے ذہنی چستی میں مدد دیتی ہے۔",
        citation: "Martorell et al., Cell 2019 (40 Hz Auditory GENUS)",
      },
      "creative-flow": {
        name: "تخلیقی روانی",
        tagline: "14 ہرٹز کھلا تخلیقی ذہن",
        description:
          "105 BPM کے ساتھ 14 ہرٹز لو-بیٹا لہریں جو لکھنے، ڈیزائن اور نئے خیالات سوچنے کے لیے بہترین ماحول بناتی ہیں۔",
        citation: "Woods et al. 2024 (12–16 Hz EEG فیز لاکنگ)",
      },
      "study-reading": {
        name: "مطالعہ اور پڑھائی",
        tagline: "12 ہرٹز بغیر خلل مطالعہ",
        description:
          "بغیر تیز دھمک کے نرم پیانو اور 12 ہرٹز ماڈیولیشن، جس میں انسانی آواز کی فریکوئنسی کم کی گئی ہے تاکہ پڑھائی میں خلل نہ پڑے۔",
        citation: "سیلینس ریڈکشن (US Patent 10,653,857)",
      },
      "hrv-resonance": {
        name: "دل کی ہم آہنگی",
        tagline: "0.1 ہرٹز (10 سیکنڈ) سانس و نبض",
        description:
          "Bernardi (Circulation 2009) کی تحقیق کے مطابق ہر 10 سیکنڈ کی نرم لہر (6 بار فی منٹ) سانس، بلڈ پریشر اور دل کی دھڑکن (HRV) کو ہم آہنگ کرتی ہے۔",
        citation: "Bernardi et al., Circulation 2009 (0.1 Hz HRV)",
        breathLabel: "5–5 متوازن سانس (0.1 Hz · 6 بار/منٹ)",
      },
      decompress: {
        name: "ذہنی راحت",
        tagline: "8 ہرٹز الفا سکون",
        description:
          "طویل کام کے بعد ذہنی تھکاوٹ اتارنے کے لیے 8 ہرٹز الفا لہریں، جو غنودگی کے بغیر پرسکون راحت دیتی ہیں۔",
        citation: "الفا 8–12 Hz ذہنی راحت (Woods 2024)",
        breathLabel: "4–4–4–4 باکس سانس",
      },
      meditate: {
        name: "مراقبہ و سکون",
        tagline: "6 ہرٹز تھیٹا خاموشی",
        description:
          "6 ہرٹز تھیٹا ماڈیولیشن اور ہلکی 3D فضائی حرکت کے ساتھ گہرے مراقبے اور قلبی اطمینان کے لیے۔",
        citation: "تھیٹا 4–8 Hz مراقبہ پروٹوکول",
        breathLabel: "4–7–8 پرسکون سانس",
      },
      recharge: {
        name: "تازہ دم وقفہ",
        tagline: "10 ہرٹز مختصر بحالی",
        description:
          "کام کے وقفوں کے درمیان 5 سے 15 منٹ میں ذہن کو تازہ دم کرنے کے لیے 10 ہرٹز الفا دھنیں۔",
        citation: "10 Hz مڈ-الفا بحالی",
        breathLabel: "4–2–6 بحالی سانس",
      },
      "deep-sleep": {
        name: "گہری نیند",
        tagline: "4.0 ← 1.5 ہرٹز ڈیلٹا سفر",
        description:
          "US Patent 10,653,857 کے مطابق 4 ہرٹز سے آہستہ آہستہ 1.5 ہرٹز ڈیلٹا لہروں کی طرف لے جاتا ہے تاکہ نیند گہری اور پرسکون ہو۔",
        citation: "US Patent 10,653,857 (ڈیلٹا 0.5–2 Hz نزول)",
        breathLabel: "4–7–8 پرسکون نیند سانس",
      },
      "slow-wave-memory": {
        name: "گہری یادداشت نیند",
        tagline: "0.85 ہرٹز نرم پنک پلسز",
        description:
          "Ngo (Neuron 2013) کی تحقیق سے متاثر 50 ملی سیکنڈ کی انتہائی نرم پنک نوائز لہریں (0.85 ہرٹز) جو گہری نیند اور یادداشت کی پختگی میں معاون ہیں۔",
        citation: "Ngo et al., Neuron 2013 (50 ms سلو ویو پلسز)",
        breathLabel: "5–5 گہری نیند سانس",
      },
      "power-nap": {
        name: "قیلولہ",
        tagline: "مختصر آرام اور نرم بیداری",
        description:
          "6 سے 3 ہرٹز تھیٹا آرام تک لے جاتا ہے اور آخری 90 سیکنڈ میں 10 ہرٹز الفا روشنی اور نرم گھنٹی کے ساتھ تازہ دم جگا دیتا ہے۔",
        citation: "US Patent 10,653,857 (قیلولہ اور نرم بیداری)",
        breathLabel: "4–4–6 آرام سانس",
      },
      "wind-down": {
        name: "سونے کی تیاری",
        tagline: "8.0 ← 3.5 ہرٹز شبانہ سکون",
        description:
          "سونے سے پہلے دوڑتے خیالات کو تھامنے کے لیے الفا 8 ہرٹز سے تھیٹا 3.5 ہرٹز کی نرم منتقلی۔",
        citation: "US Patent 10,653,857 (سونے سے قبل سکون)",
        breathLabel: "4–7–8 شبانہ سانس",
      },
      "rahman-full-relax": {
        name: "مکمل سکون و راحت",
        tagline: "سانس 0.1 Hz + بارش و سمندر کا سکون",
        description:
          "مکمل روحانی و جسمانی سکون: سورۃ الرحمٰن کی خالص تلاوت، 5–5 سانس کی مشق، اور بارش و سمندری لہروں کی نرم آمیزش۔",
        citation: "سورۃ الرحمٰن (2021) + 0.1 Hz HRV سکون (Circulation 2009)",
        breathLabel: "5–5 مکمل سکون سانس (0.1 Hz)",
      },
      "rahman-pure": {
        name: "خالص تلاوت",
        tagline: "بغیر کسی میوزک کے سورۃ الرحمٰن",
        description:
          "سورۃ الرحمٰن کی نہایت صاف اور خالص تلاوت، بغیر کسی موسیقی یا تبدیلی کے — قلبی سکون اور روحانی راحت کے لیے۔",
        citation: "J. Religion & Health (پاکستان 2019، 2021) · الفا لہریں اور سکون",
        breathLabel: "5–5 پرسکون سانس",
      },
      "rahman-rain": {
        name: "نرم بارش کے ساتھ",
        tagline: "تلاوت اور ہلکی بارش کی آواز",
        description:
          "سورۃ الرحمٰن کی خالص تلاوت کے ساتھ جنگل کے پتوں پر نرم بارش کی پرسکون آواز۔",
        citation: "سورۃ الرحمٰن (2021) + قدرتی سکون (2017)",
        breathLabel: "5–5 پرسکون سانس",
      },
      "rahman-night": {
        name: "رات کا سناٹا",
        tagline: "تلاوت اور ٹھنڈی ہوا کا جھونکا",
        description:
          "سونے سے قبل یا شبانہ تدبر کے لیے سورۃ الرحمٰن کی تلاوت اور نرم ہوا۔",
        citation: "سورۃ الرحمٰن · شبانہ اطمینان",
        breathLabel: "4–7–8 شبانہ سانس",
      },
    },
    trackNames: {
      focus: [
        "افقِ سکون",
        "روشن راہ",
        "پرسکون دھارا",
        "شفاف ترتیب",
        "ذہنی توازن",
        "نکھرا افق",
        "نظم و روانی",
        "واضح مدار",
      ],
      relax: [
        "ٹھہرا پانی",
        "دیودار کی چھاؤں",
        "مخملی شام",
        "کھلا آنگن",
        "نرم جھونکا",
        "ساحل کی روشنی",
        "خاموش باغ",
        "پرسکون فضا",
      ],
      sleep: [
        "آدھی رات کی لہر",
        "رات کی قندیل",
        "سَجَى کی خاموشی",
        "دھیما مدار",
        "چاندنی وادی",
        "نرم چاند",
        "خاموش جھیل",
        "گہری نیند",
      ],
      rahman: ["سُورَةُ الرَّحْمَٰن"],
    },
    soundscapes: {
      lofi: {
        name: "لو-فائی الیکٹرانک",
        shortName: "لو-فائی",
        description: "نرم الیکٹرک کیز، گہرا بیس اور دھیما ردھم",
        textureTag: "نرم کیز",
      },
      ambient: {
        name: "فضائی ایمبیئنٹ",
        shortName: "ایمبیئنٹ",
        description: "وسیع اور دھیمی لہریں جو ذہن کو سکون دیں",
        textureTag: "وسیع لہریں",
      },
      piano: {
        name: "نرم پیانو اور تار",
        shortName: "پیانو",
        description: "ملائم پیانو کی دھنیں اور ریشمی اسٹرنگز",
        textureTag: "قدرتی",
      },
      cinematic: {
        name: "سنیماٹک سنتھ",
        shortName: "سنیماٹک",
        description: "منظم اینالاگ دھنیں جو کام کی رفتار برقرار رکھیں",
        textureTag: "منظم",
      },
      organic: {
        name: "آرگینک سادہ",
        shortName: "آرگینک",
        description: "ہلکی لکڑی کی کلمبا دھنیں اور پرسکون گونج",
        textureTag: "سادہ",
      },
    },
    landscapes: {
      scenesLabel: "تیار مناظر",
      clear: (n) => `صاف کریں (${n})`,
      categories: {
        all: "تمام آوازیں",
        water: "پانی اور بارش",
        woodland: "جنگل اور ہوا",
        atmosphere: "آگ اور آسمان",
      },
      researchNote:
        "قدرتی آوازیں اعصابی سکون اور توجہ بحال کرتی ہیں (Gould van Praag 2017)",
      badges: { stock: "اصلی ریکارڈنگ", loading: "لوڈنگ", synth: "سنتھ" },
      scenes: {
        "rainy-cabin": {
          name: "برساتی جھونپڑی",
          subtitle: "جنگل کی بارش + الاؤ",
        },
        "coastal-breeze": {
          name: "ساحلی افق",
          subtitle: "سمندری لہریں + صنوبر کی ہوا",
        },
        "alpine-morning": {
          name: "پہاڑی صبح",
          subtitle: "پہاڑی ندی + صبح کے پرندے",
        },
        "midnight-storm": {
          name: "رات کا طوفان",
          subtitle: "ہلکی بارش + دور کی گرج",
        },
        "starlit-meadow": {
          name: "ستاروں بھرا میدان",
          subtitle: "رات کا سناٹا + صنوبر کی ہوا",
        },
      },
      layers: {
        "forest-rain": {
          name: "جنگل کی بارش",
          description: "درختوں کے پتوں پر نرم بارش کی بوندیں",
        },
        "light-rain": {
          name: "ہلکی بارش",
          description: "مسلسل اور پرسکون رم جھم",
        },
        "ocean-waves": {
          name: "سمندری لہریں",
          description: "ساحل سے ٹکراتی دھیمی لہریں",
        },
        "mountain-river": {
          name: "پہاڑی ندی",
          description: "پہاڑی چشمے اور بہتے پانی کی آواز",
        },
        "pine-wind": {
          name: "صنوبر کی ہوا",
          description: "درختوں میں سرسراتی ٹھنڈی ہوا",
        },
        "dawn-birds": {
          name: "صبح کے پرندے",
          description: "فجر کے وقت پرندوں کی چہچہاہٹ",
        },
        "night-crickets": {
          name: "رات کا سناٹا",
          description: "کھلے آسمان تلے رات کی پرسکون آوازیں",
        },
        campfire: {
          name: "الاؤ کی گرمی",
          description: "جلتی لکڑی کی نرم اور گرم آواز",
        },
        thunder: {
          name: "دور کی گرج",
          description: "بادلوں کی دھیمی اور گہری گرج",
        },
        "brown-noise": {
          name: "گہری براؤن نوائز",
          description: "اردگرد کا شور چھپانے والی نرم گونج",
        },
      },
    },
    neuralLab: {
      crossoverTitle: "سہ-بینڈ صوتی تقسیم",
      offControl: "بند · موازنہ",
      subBass: "گہرا بیس",
      steadyDry: "بغیر تبدیلی",
      amActive: "AM فعال",
      entrainment: "نیورل بینڈ",
      cosineAm: (pct) => `${pct}% 0° کوسائن AM`,
      bypassed: "بند",
      airKeys: "اوپری سر",
      salienceSmooth: "2.4kHz کمی · نرم",
      unfiltered: "کھلا",
      neuralEffectLevel: "نیورل اثر کی شدت",
      depthLabel: (pct) => `${pct}% گہرائی`,
      levels: {
        low: {
          label: "ہلکا",
          note: "پڑھائی اور ہلکے کام کے لیے نہایت نرم 200Hz–1kHz ماڈیولیشن۔",
        },
        medium: {
          label: "درمیانہ",
          note: "Woods 2024 کا معیاری درجہ — متوازن ذہنی ارتکاز کے لیے۔",
        },
        high: {
          label: "تیز",
          note: "گہری ماڈیولیشن — زیادہ شور یا ADHD میں بہترین۔",
        },
      },
      rateTitle: "فریکوئنسی ٹیسٹ (تجربہ 4 + 40 Hz)",
      rateSubnote: "ہر فریکوئنسی پر آواز کا توازن یکساں رہتا ہے۔",
      rates: {
        auto: { label: "خودکار", note: "موجودہ سرگرمی کا سائنسی ہدف" },
        off: { label: "بند", note: "بغیر ماڈیولیشن موازنہ" },
        "8": { label: "8 Hz", note: "الفا لہر (تجربہ 4)" },
        "16": { label: "16 Hz", note: "بیٹا لہر · ADHD کے لیے بہترین" },
        "32": { label: "32 Hz", note: "لو گیما لہر" },
        "40": { label: "40 Hz", note: "40 Hz گیما (MIT تحقیق)" },
      },
      stochasticTitle: "اسٹوکاسٹک ریزونینس نوائز",
      stochasticTag: "Nigg 2024 (ADHD)",
      stochasticTypes: { off: "بند", pink: "پنک 1/f", white: "وائٹ" },
      snrLabel: "متوازن نوائز کی سطح",
      warmthTitle: "آواز کی نرمی اور گرمی",
      warmthCrisp: "واضح",
      warmthWarm: "نرم",
      warmthDark: "گہری نیند",
      warmthLeft: "زیادہ واضح سر",
      warmthRight: "زیادہ نرم اور دبی آواز",
      toggles: {
        bandLimit: {
          title: "200Hz–1kHz محدود بینڈ",
          desc: "ماڈیولیشن کو درمیانی بینڈ تک رکھتا ہے (Woods 2024)۔",
        },
        salience: {
          title: "آواز کی چبھن کم کریں",
          desc: "2.4 kHz انسانی آواز کی حد کم کر کے توجہ بچاتا ہے۔",
        },
        hrv: {
          title: "0.1 Hz دل کی لہر",
          desc: "10 سیکنڈ کی لہر سانس اور HRV کو ہم آہنگ کرتی ہے۔",
        },
        slowWave: {
          title: "0.85 Hz پنک پلسز",
          desc: "50 ms کی نرم نیند لہریں (Ngo, Neuron 2013)۔",
        },
        spatial: {
          title: "3D فضائی حرکت",
          desc: "آہستہ گردش کان کی تھکاوٹ سے بچاتی ہے۔",
        },
        binaural: {
          title: "بائی نیورل ہیڈ فون لیئر",
          desc: "ہیڈ فونز کے لیے ہلکی بائیں/دائیں فریکوئنسی۔",
        },
      },
    },
    timer: {
      sessionLength: "سیشن کا دورانیہ",
      infiniteFlow: "مسلسل جاری",
      minutesUnit: (m) => `${m} منٹ`,
      pomodoroCycleSummary: (f, b) => `${f} منٹ توجہ / ${b} منٹ وقفہ`,
      customPlaceholder: "منٹ",
      pomodoroTitle: "پومودورو آٹو سائیکل",
      pomodoroDesc: "خودکار طور پر توجہ اور سکون کے وقفے بدلتا ہے۔",
      focusMinLabel: "توجہ (منٹ)",
      breakMinLabel: "وقفہ (منٹ)",
      fadeOutTitle: "15 سیکنڈ نرم اختتام",
      fadeOutDesc: "وقت پورا ہونے پر آواز آہستہ آہستہ مدھم ہو جاتی ہے۔",
    },
    modal: {
      presetsTab: "محفوظ",
      statsTab: "رپورٹ",
      researchTab: "تحقیق اور شارٹ کٹس",
      presetPlaceholder: "مکس کا نام لکھیں (مثلاً: صبح کی کوڈنگ + بارش)",
      saveMix: "محفوظ کریں",
      noPresetsTitle: "ابھی کوئی سیٹنگ محفوظ نہیں",
      noPresetsDesc:
        "اپنی پسندیدہ حالت، موسیقی اور قدرتی آوازیں ملا کر یہاں محفوظ کریں تاکہ ایک کلک پر چلا سکیں۔",
      load: "چلائیں",
      todayLabel: (st) => `آج · ${st}`,
      recentSessions: (n) => `حالیہ سیشنز (${n})`,
      clearLog: "ریکارڈ صاف کریں",
      noSessionsTitle: "ابھی کوئی سیشن محفوظ نہیں",
      noSessionsDesc:
        "کم از کم ایک منٹ کے سیشنز مکمل ہونے یا روکنے پر خودکار محفوظ ہو جاتے ہیں۔",
      researchHeading: "سَجَى میں شامل مستند سائنسی تحقیقات",
      studiesBadge: "7 تحقیقات",
      studies: [
        {
          title: "1. 200Hz–1kHz بیٹا ماڈیولیشن · Woods et al., Communications Biology (2024)",
          meta: "PMC11499863 · NSF #1720698 · US Pat. 11,957,467",
          body: "120 BPM پر 16 ہرٹز ماڈیولیشن کو صرف 200Hz–1kHz بینڈ میں محدود رکھنے سے دماغی ہم آہنگی (Cohen's d = 3.74) اور ADHD والے افراد کی توجہ میں نمایاں بہتری آئی (p = 0.048)۔",
        },
        {
          title: "2. 0.1 ہرٹز دل اور سانس کی ہم آہنگی · Bernardi et al., Circulation (2009)",
          meta: "PMID 19569263 · امریکن ہارٹ ایسوسی ایشن",
          body: "ہر 10 سیکنڈ (0.10 ہرٹز) کی نرم صوتی لہر سانس، بلڈ پریشر اور دل کی دھڑکن کے توازن (HRV) کو قدرتی طور پر بہتر بناتی ہے۔",
        },
        {
          title: "3. گہری نیند کی پنک نوائز لہریں · Ngo et al., Neuron (2013)",
          meta: "PMID 23583623 · Born Lab · US Pat. 10,653,857",
          body: "0.85 ہرٹز پر 50 ملی سیکنڈ کی نرم پنک نوائز لہروں نے گہری نیند اور یادداشت کو مضبوط بنایا؛ سَجَى میں اسے ڈیلٹا نزول کے ساتھ شامل کیا گیا ہے۔",
        },
        {
          title: "4. ADHD کے لیے اسٹوکاسٹک ریزونینس · Nigg et al., JAACAP (2024)",
          meta: "PMC11283987 · 13 تحقیقات، 335 شرکاء",
          body: "متوازن پنک 1/f اور وائٹ نوائز نے توجہ کی کمی (ADHD) کے شکار افراد کی کارکردگی میں واضح بہتری دکھائی (g = 0.249, p < 0.0001)۔",
        },
        {
          title: "5. 40 ہرٹز گیما صوتی تحریک · Martorell et al., Cell (2019)",
          meta: "PMC6774262 · MIT Picower Institute",
          body: "40 ہرٹز (25 ملی سیکنڈ) تال دماغی گیما لہروں کو ہم آہنگ کرتا ہے؛ سَجَى میں اسے آرام دہ درمیانی بینڈ میں پیش کیا گیا ہے۔",
        },
        {
          title: "6. قدرتی مناظر اور اعصابی بحالی · Gould van Praag et al., Scientific Reports (2017)",
          meta: "PMID 28345604 · Nature Portfolio",
          body: "بارش، پانی اور جنگل کی قدرتی آوازیں اعصابی تناؤ کم کرتی ہیں اور بیرونی توجہ کو بہتر بناتی ہیں۔",
        },
        {
          title: "7. سورۃ الرحمٰن کی تلاوت اور دل و دماغ کا سکون · Journal of Religion and Health (2019، 2021)",
          meta: "PMID 28900859 · DOI 10.1007/s10943-021-01431-2 · پاکستان",
          body: "پاکستان میں کی گئی کلینیکل تحقیقات میں سورۃ الرحمٰن کی تلاوت سننے سے بلڈ پریشر میں کمی، دماغ کی الفا لہروں میں اضافہ اور ذہنی دباؤ میں واضح راحت دیکھی گئی۔",
        },
      ],
      shortcutsHeading: "کی بورڈ شارٹ کٹس",
      shortcuts: [
        ["Space", "چلائیں / روکیں"],
        ["N", "نیا موسیقی انداز"],
        ["M", "آواز بند / چالو"],
        ["1 / 2 / 3 / 4", "توجہ / سکون / نیند / سورۃ الرحمٰن"],
        ["F", "مکمل سکون موڈ"],
        ["Esc", "بند کریں"],
      ],
    },
    toasts: {
      newVariation: "نیا موسیقی انداز تیار ہو گیا",
      savedPreset: (n) => `"${n}" محفوظ ہو گیا`,
      loadedPreset: (n) => `"${n}" لوڈ ہو گیا`,
      landscapeScene: (n, s) => `قدرتی منظر: ${n} (${s})`,
      pomodoroEnabled: (f, b) => `پومودورو فعال (${f} منٹ توجہ / ${b} منٹ وقفہ)`,
      pomodoroBreakStart: (c, b) => `توجہ سیشن #${c} مکمل · ${b} منٹ کا وقفہ شروع`,
      pomodoroFocusStart: (c) => `وقفہ ختم · توجہ سیشن #${c} شروع`,
      powerNapDone: "قیلولہ مکمل · تازہ دم بیدار ہوں",
      sleepDone: "نیند کا سیشن مکمل · آواز مدھم ہو گئی",
      sessionDone: (a) => `${a} سیشن مکمل ہو گیا`,
    },
    footer: {
      left: "سَجَى (Sa'jaa) · 6 مستند سائنسی پروٹوکولز · قدرتی ایچ ڈی آوازیں",
      right: "Space چلائیں · N نیا انداز · 1/2/3 حالت · F سکون",
    },
  },
};

export function detectInitialLocale(): Locale {
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ar" || param === "ur" || param === "en") return param;

    const attr = document.documentElement.getAttribute("data-default-lang");
    if (attr === "ar" || attr === "ur" || attr === "en") return attr;

    const saved = localStorage.getItem("sajaa_locale_v1");
    if (saved === "ar" || saved === "ur" || saved === "en") return saved;
  } catch {
    // ignore storage/search errors
  }
  return "en";
}
