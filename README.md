# Sa'jaa (سَجَى) — Neuro-Acoustic Focus, Relax & Sleep Audio

Live app (English, Arabic RTL, and Urdu Nastaliq RTL):

- **English**: https://saadmsft.github.io/sajaa/
- **العربية (Arabic RTL)**: https://saadmsft.github.io/sajaa/ar/
- **اردو (Urdu Nastaliq RTL)**: https://saadmsft.github.io/sajaa/ur/

## Peer-Reviewed Acoustic Protocols Implemented

1. **200 Hz–1 kHz Band-Limited Rapid AM** — Woods et al., *Communications Biology* (2024; `PMC11499863`, NSF STTR `#1720698`) & US Patent `11,957,467`: 3-band frequency crossover confining 0°-phase sculpted cosine amplitude modulation to `200 Hz–1 kHz` on a `120 BPM` 32nd-note grid (`16 Hz Beta`), with live Experiment 4 A/B rate switching (`Off / 8 / 16 / 32 Hz`).
2. **0.1 Hz HRV Cardiovascular Resonance** — Bernardi et al., *Circulation* (2009; `PMID 19569263`): 10-second (`6 cycles/min`) acoustic phrase swells paired with a `5–5` breath guide.
3. **Slow-Wave Sleep Pink-Noise Pulses & Delta Descent** — Ngo et al., *Neuron* (2013; `PMID 23583623`) & US Patent `10,653,857`: ultra-soft `50 ms` 1/f pink-noise doublets (`5 ms` cosine ramps) at `0.85 Hz`, progressive delta descent (`4.0 → 1.5 Hz`), and `2.4 kHz` salience reduction EQ.
4. **Stochastic Resonance for ADHD** — Nigg et al., *JAACAP* Meta-Analysis (2024; `PMC11283987`, `g = 0.249`): calibrated Pink 1/f and White noise generator with SNR control.
5. **40 Hz Gamma Clarity** — Martorell et al., *Cell* (2019; `PMC6774262`): smooth band-limited 40 Hz (`25 ms`) gamma entrainment mode.
6. **Naturalistic Landscape Soundscapes** — Gould van Praag et al., *Scientific Reports* (2017; `PMID 28345604`): 10 royalty-free field-recording layers and 5 curated scenes with equal-power loop smoothing and offline Web Audio fallback.
7. **Surah Ar-Rahman Mode & Full Relaxation Waves** — Bundled offline recitation of Surah Ar-Rahman (`سُورَةُ الرَّحْمَٰن`, 14:26) in Pure Recitation mode or **Full Relaxation** mode pairing warm `2 / 4 / 6 / 8 Hz` Theta/Delta relaxation waves (`136.1 Hz` open-fifth carrier + stereo binaural) with softly dimmed Surah Ar-Rahman (`42%` default) and guided `5–5` 0.1 Hz HRV breathing (*Journal of Religion and Health*, 2019 & 2021).

## Native Mobile Apps (iOS & Android)

### Mobile Screenshots

#### Native iOS (SwiftUI + `AVAudioEngine` — iPhone 17 Pro)
| Focus · 16 Hz Band-Limited AM | Surah Ar-Rahman · 4 Hz Relaxation Waves | Urdu RTL (اردو) · Surah Ar-Rahman |
| :---: | :---: | :---: |
| <img src="docs/screenshots/ios-focus.png" width="240" alt="Sa'jaa iOS Focus Player" /> | <img src="docs/screenshots/ios-rahman.png" width="240" alt="Sa'jaa iOS Surah Ar-Rahman 4 Hz Full Relaxation" /> | <img src="docs/screenshots/ios-urdu.png" width="240" alt="Sa'jaa iOS Urdu RTL Surah Ar-Rahman" /> |

#### Native Android (Kotlin + Jetpack Compose + `AudioTrack` — Pixel 8)
| Focus · 16 Hz Band-Limited AM | Surah Ar-Rahman · 4 Hz Relaxation Waves | Urdu RTL (اردو) · Surah Ar-Rahman |
| :---: | :---: | :---: |
| <img src="docs/screenshots/android-focus.png" width="240" alt="Sa'jaa Android Focus Player" /> | <img src="docs/screenshots/android-rahman.png" width="240" alt="Sa'jaa Android Surah Ar-Rahman 4 Hz Full Relaxation" /> | <img src="docs/screenshots/android-urdu.png" width="240" alt="Sa'jaa Android Urdu RTL Surah Ar-Rahman" /> |

### Native iOS (`ios/`) — SwiftUI + `AVAudioEngine`
- Lock-free 44.1 kHz stereo `AVAudioSourceNode` DSP engine implementing all 7 peer-reviewed protocols, `AVAudioSession.Category.playback` background audio, Lock Screen / Control Center (`MPNowPlayingInfoCenter`), bundled offline Surah Ar-Rahman (`AVAudioPlayer`), cached Stock HD landscapes, Relax Guard `UNUserNotificationCenter` alerts, and trilingual **EN / عربي RTL / اردو RTL** UI.
- Open `ios/Sajaa.xcodeproj` in Xcode 16+ (targets iOS 17.0+) and press Run, or build from CLI:
  ```bash
  xcodebuild -project ios/Sajaa.xcodeproj -scheme Sajaa -configuration Debug -sdk iphonesimulator build
  ```

### Native Android (`android/`) — Kotlin + Jetpack Compose + `AudioTrack`
- Native 44.1 kHz stereo PCM `AudioTrack` DSP engine implementing all 7 peer-reviewed protocols, Android Foreground Media Service (`FOREGROUND_SERVICE_MEDIA_PLAYBACK`) with persistent lock-screen playback notification, bundled offline Surah Ar-Rahman (`res/raw/surah_ar_rahman.mp3`), cached Stock HD landscapes, Relax Guard break notifications, and trilingual **EN / عربي RTL / اردو RTL** Jetpack Compose UI.
- Download the ready-to-install `.apk` from [GitHub Releases](https://github.com/saadmsft/sajaa/releases) or build locally:
  ```bash
  cd android && ./gradlew assembleDebug
  # Output: android/app/build/outputs/apk/debug/app-debug.apk
  ```

## macOS Rust Companion App (Tauri v2)

Sa'jaa includes a native macOS companion app (`src-tauri/`) written in Rust with Tauri v2:

- **Live macOS Menu Bar Countdown**: Shows `سَجَى 24:59` (focus) or `Relax 04:58` / `استرخاء` / `سکون` directly in the macOS menu bar with 1-click relax triggers (`5m HRV 0.1 Hz`, `10m Decompress 8 Hz`, `15m Meditate 6 Hz`) and Work→Relax Break Guard presets (`25/5`, `45/10`, `60/10`, `20/2`).
- **Native macOS Break Notifications (EN / AR / UR)**: Automatically alerts you when it's time to unwind, optionally surfaces the window with the guided Breath Pacer, and seamlessly shifts audio from Focus into Relax.
- **Close-to-Menu-Bar**: Closing the window keeps your Rust timer and neuro-acoustic session running quietly in the menu bar.

Download prebuilt Apple Silicon `.dmg` / `.app` binaries from [GitHub Releases](https://github.com/saadmsft/sajaa/releases) or build locally:

```bash
pnpm install
pnpm run tauri dev    # run macOS companion in dev mode
pnpm run tauri build  # package Sa'jaa.app & .dmg
```

## Local Development

```bash
pnpm install
pnpm dev
```

Build the GitHub Pages output (`dist/`, `dist/ar/`, `dist/ur/`):

```bash
pnpm run build:pages
```
