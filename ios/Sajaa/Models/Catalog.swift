import SwiftUI

enum AppLocale: String, CaseIterable, Identifiable, Codable {
    case en, ar, ur
    var id: String { rawValue }

    var shortLabel: String {
        switch self {
        case .en: return "EN"
        case .ar: return "عربي"
        case .ur: return "اردو"
        }
    }

    var isRTL: Bool { self != .en }

    var layoutDirection: LayoutDirection {
        isRTL ? .rightToLeft : .leftToRight
    }
}

enum MentalState: String, CaseIterable, Identifiable, Codable {
    case focus, relax, sleep, rahman
    var id: String { rawValue }

    var symbolName: String {
        switch self {
        case .focus: return "brain.head.profile"
        case .relax: return "wind"
        case .sleep: return "moon.stars.fill"
        case .rahman: return "book.closed.fill"
        }
    }

    var colorA: Color {
        switch self {
        case .focus: return Color(red: 99/255, green: 102/255, blue: 241/255)
        case .relax: return Color(red: 16/255, green: 185/255, blue: 129/255)
        case .sleep: return Color(red: 124/255, green: 58/255, blue: 237/255)
        case .rahman: return Color(red: 5/255, green: 150/255, blue: 105/255)
        }
    }

    var colorB: Color {
        switch self {
        case .focus: return Color(red: 34/255, green: 211/255, blue: 238/255)
        case .relax: return Color(red: 45/255, green: 212/255, blue: 191/255)
        case .sleep: return Color(red: 236/255, green: 72/255, blue: 153/255)
        case .rahman: return Color(red: 245/255, green: 158/255, blue: 11/255)
        }
    }

    var colorC: Color {
        switch self {
        case .focus: return Color(red: 168/255, green: 85/255, blue: 247/255)
        case .relax: return Color(red: 245/255, green: 158/255, blue: 11/255)
        case .sleep: return Color(red: 59/255, green: 130/255, blue: 246/255)
        case .rahman: return Color(red: 20/255, green: 184/255, blue: 166/255)
        }
    }

    func label(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.focus, .en): return "Focus"
        case (.focus, .ar): return "تركيز"
        case (.focus, .ur): return "توجہ"
        case (.relax, .en): return "Relax"
        case (.relax, .ar): return "استرخاء"
        case (.relax, .ur): return "سکون"
        case (.sleep, .en): return "Sleep"
        case (.sleep, .ar): return "نوم"
        case (.sleep, .ur): return "نیند"
        case (.rahman, .en): return "Surah Rahman"
        case (.rahman, .ar): return "سورة الرحمن"
        case (.rahman, .ur): return "سورۃ الرحمٰن"
        }
    }
}

enum NeuralLevel: String, CaseIterable, Identifiable, Codable {
    case low, medium, high
    var id: String { rawValue }

    var amDepth: Float {
        switch self {
        case .low: return 0.18
        case .medium: return 0.34
        case .high: return 0.54
        }
    }

    var depthPercent: Int {
        switch self {
        case .low: return 18
        case .medium: return 34
        case .high: return 54
        }
    }

    var binauralGain: Float {
        switch self {
        case .low: return 0.032
        case .medium: return 0.052
        case .high: return 0.072
        }
    }

    func label(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.low, .en): return "Low"
        case (.low, .ar): return "خفيف"
        case (.low, .ur): return "ہلکا"
        case (.medium, .en): return "Medium"
        case (.medium, .ar): return "متوسط"
        case (.medium, .ur): return "درمیانہ"
        case (.high, .en): return "High"
        case (.high, .ar): return "قوي"
        case (.high, .ur): return "تیز"
        }
    }
}

enum ModRateOverride: String, CaseIterable, Identifiable, Codable {
    case auto, off, hz8, hz16, hz32, hz40
    var id: String { rawValue }

    var hzValue: Double? {
        switch self {
        case .auto: return nil
        case .off: return 0
        case .hz8: return 8
        case .hz16: return 16
        case .hz32: return 32
        case .hz40: return 40
        }
    }

    func label(_ locale: AppLocale) -> String {
        switch self {
        case .auto: return locale == .ar ? "تلقائي" : (locale == .ur ? "خودکار" : "Auto")
        case .off: return locale == .ar ? "إيقاف" : (locale == .ur ? "بند" : "Off")
        case .hz8: return "8 Hz"
        case .hz16: return "16 Hz"
        case .hz32: return "32 Hz"
        case .hz40: return "40 Hz"
        }
    }
}

enum StochasticNoiseType: String, CaseIterable, Identifiable, Codable {
    case off, pink, white
    var id: String { rawValue }

    func label(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.off, .en): return "Off"
        case (.off, .ar): return "إيقاف"
        case (.off, .ur): return "بند"
        case (.pink, .en): return "Pink 1/f"
        case (.pink, .ar): return "وردي 1/f"
        case (.pink, .ur): return "پنک 1/f"
        case (.white, .en): return "White"
        case (.white, .ar): return "أبيض"
        case (.white, .ur): return "وائٹ"
        }
    }
}

enum SoundscapeId: String, CaseIterable, Identifiable, Codable {
    case lofi, ambient, piano, cinematic, organic
    var id: String { rawValue }

    var symbol: String {
        switch self {
        case .lofi: return "waveform.circle.fill"
        case .ambient: return "sparkles"
        case .piano: return "pianokeys"
        case .cinematic: return "film.stack.fill"
        case .organic: return "leaf.fill"
        }
    }

    func name(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.lofi, .en): return "Lo-Fi Electronic"
        case (.lofi, .ar): return "لو-فاي إلكتروني"
        case (.lofi, .ur): return "لو-فائی الیکٹرانک"
        case (.ambient, .en): return "Atmospheric Ambient"
        case (.ambient, .ar): return "أجواء سحابية"
        case (.ambient, .ur): return "فضائی ایمبیئنٹ"
        case (.piano, .en): return "Felt Piano & Strings"
        case (.piano, .ar): return "بيانو ناعم وأوتار"
        case (.piano, .ur): return "نرم پیانو اور تار"
        case (.cinematic, .en): return "Cinematic Synth"
        case (.cinematic, .ar): return "سينث سينمائي"
        case (.cinematic, .ur): return "سنیماٹک سنتھ"
        case (.organic, .en): return "Organic Minimal"
        case (.organic, .ar): return "عضوي هادئ"
        case (.organic, .ur): return "آرگینک سادہ"
        }
    }

    func subtitle(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.lofi, .en): return "Warm keys, soft sub-bass, muted pulse"
        case (.lofi, .ar): return "مفاتيح دافئة وإيقاع خافت يحافظ على النسق"
        case (.lofi, .ur): return "نرم کیز، گہرا بیس اور دھیما ردھم"
        case (.ambient, .en): return "Lush evolving pads & spacious reverb"
        case (.ambient, .ar): return "طبقات صوتية غنية تتطور ببطء"
        case (.ambient, .ur): return "وسیع اور دھیمی لہریں"
        case (.piano, .en): return "Soft-hammer felt piano & strings"
        case (.piano, .ar): return "لمسات بيانو حريرية وأوتار دافئة"
        case (.piano, .ur): return "ملائم پیانو اور ریشمی تار"
        case (.cinematic, .en): return "Analog bass & crystalline arpeggios"
        case (.cinematic, .ar): return "عمق صوتي منظم للتركيز العالي"
        case (.cinematic, .ur): return "منظم اینالاگ دھنیں"
        case (.organic, .en): return "Warm kalimba plucks on resonant drones"
        case (.organic, .ar): return "نقرات خشبية لطيفة على خلفية متناغمة"
        case (.organic, .ur): return "ہلکی کلمبا اور پرسکون گونج"
        }
    }
}

enum VisualizerMode: String, CaseIterable, Identifiable {
    case wave, pulse, breath, still
    var id: String { rawValue }

    func label(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.wave, .en): return "Orb"
        case (.wave, .ar): return "هالة"
        case (.wave, .ur): return "ہالہ"
        case (.pulse, .en): return "Spectrum"
        case (.pulse, .ar): return "طيف"
        case (.pulse, .ur): return "طیف"
        case (.breath, .en): return "Breath"
        case (.breath, .ar): return "تنفس"
        case (.breath, .ur): return "سانس"
        case (.still, .en): return "Ribbon"
        case (.still, .ar): return "موجة"
        case (.still, .ur): return "لہر"
        }
    }
}

enum AmbientLayerId: String, CaseIterable, Identifiable, Codable {
    case forestRain = "forest-rain"
    case lightRain = "light-rain"
    case oceanWaves = "ocean-waves"
    case mountainRiver = "mountain-river"
    case pineWind = "pine-wind"
    case dawnBirds = "dawn-birds"
    case nightCrickets = "night-crickets"
    case campfire = "campfire"
    case thunder = "thunder"
    case brownNoise = "brown-noise"

    var id: String { rawValue }

    var symbol: String {
        switch self {
        case .forestRain: return "cloud.rain.fill"
        case .lightRain: return "cloud.drizzle.fill"
        case .oceanWaves: return "water.waves"
        case .mountainRiver: return "drop.fill"
        case .pineWind: return "wind"
        case .dawnBirds: return "bird.fill"
        case .nightCrickets: return "moon.stars"
        case .campfire: return "flame.fill"
        case .thunder: return "cloud.bolt.fill"
        case .brownNoise: return "mountain.2.fill"
        }
    }

    var stockUrl: URL? {
        let base = "https://cdn.jsdelivr.net/gh/remvze/moodist@main/public/sounds/"
        let suffix: String? = switch self {
        case .forestRain: "rain/rain-on-leaves.mp3"
        case .lightRain: "rain/light-rain.mp3"
        case .oceanWaves: "nature/waves.mp3"
        case .mountainRiver: "nature/river.mp3"
        case .pineWind: "nature/wind-in-trees.mp3"
        case .dawnBirds: "animals/birds.mp3"
        case .nightCrickets: "animals/crickets.mp3"
        case .campfire: "nature/campfire.mp3"
        case .thunder: "rain/thunder.mp3"
        case .brownNoise: nil
        }
        return suffix.flatMap { URL(string: base + $0) }
    }

    var tintColor: Color {
        switch self {
        case .forestRain: return .mint
        case .lightRain: return .cyan
        case .oceanWaves: return .blue
        case .mountainRiver: return .teal
        case .pineWind: return .green
        case .dawnBirds: return .yellow
        case .nightCrickets: return .purple
        case .campfire: return .orange
        case .thunder: return .indigo
        case .brownNoise: return .brown
        }
    }

    func name(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.forestRain, .en): return "Forest Rain"
        case (.forestRain, .ar): return "مطر الغابة"
        case (.forestRain, .ur): return "جنگل کی بارش"
        case (.lightRain, .en): return "Gentle Rain"
        case (.lightRain, .ar): return "مطر هادئ"
        case (.lightRain, .ur): return "ہلکی بارش"
        case (.oceanWaves, .en): return "Ocean Waves"
        case (.oceanWaves, .ar): return "أمواج البحر"
        case (.oceanWaves, .ur): return "سمندری لہریں"
        case (.mountainRiver, .en): return "Mountain River"
        case (.mountainRiver, .ar): return "نهر جبلي"
        case (.mountainRiver, .ur): return "پہاڑی ندی"
        case (.pineWind, .en): return "Pine Wind"
        case (.pineWind, .ar): return "ريح الصنوبر"
        case (.pineWind, .ur): return "صنوبر کی ہوا"
        case (.dawnBirds, .en): return "Forest Birds"
        case (.dawnBirds, .ar): return "عصافير الفجر"
        case (.dawnBirds, .ur): return "صبح کے پرندے"
        case (.nightCrickets, .en): return "Night Meadow"
        case (.nightCrickets, .ar): return "سكون الليل"
        case (.nightCrickets, .ur): return "رات کا سناٹا"
        case (.campfire, .en): return "Campfire"
        case (.campfire, .ar): return "نار الموقد"
        case (.campfire, .ur): return "الاؤ کی گرمی"
        case (.thunder, .en): return "Distant Thunder"
        case (.thunder, .ar): return "رعد بعيد"
        case (.thunder, .ur): return "دور کی گرج"
        case (.brownNoise, .en): return "Warm Brown Noise"
        case (.brownNoise, .ar): return "ضوضاء بنية دافئة"
        case (.brownNoise, .ur): return "گہری براؤن نوائز"
        }
    }
}

struct BreathPattern: Equatable {
    let inhaleSec: Double
    let holdSec: Double
    let exhaleSec: Double
    let restSec: Double
    let labelEn: String
    let labelAr: String
    let labelUr: String

    func label(_ locale: AppLocale) -> String {
        switch locale {
        case .en: return labelEn
        case .ar: return labelAr
        case .ur: return labelUr
        }
    }
}

struct ActivityProfile: Identifiable, Equatable {
    let id: String
    let state: MentalState
    let nameEn: String
    let nameAr: String
    let nameUr: String
    let citation: String
    let modHz: Double
    let endModHz: Double?
    let descentMinutes: Double?
    let bpm: Double
    let defaultDurationMin: Int
    let recommendedSoundscape: SoundscapeId
    let defaultWarmth: Double
    let hasPulseRhythm: Bool
    let recommendedNeuralLevel: NeuralLevel
    let recommendedHrvSwell: Bool
    let recommendedSlowWavePulses: Bool
    let recommendedStochasticNoise: StochasticNoiseType
    let recommendedAmbient: [AmbientLayerId: Double]
    let isRecitation: Bool
    let isFullRelaxation: Bool
    let isPowerNap: Bool
    let breathPattern: BreathPattern

    func name(_ locale: AppLocale) -> String {
        switch locale {
        case .en: return nameEn
        case .ar: return nameAr
        case .ur: return nameUr
        }
    }
}

struct LandscapeScene: Identifiable {
    let id: String
    let nameEn: String
    let nameAr: String
    let nameUr: String
    let layers: [AmbientLayerId: Double]

    func name(_ locale: AppLocale) -> String {
        switch locale {
        case .en: return nameEn
        case .ar: return nameAr
        case .ur: return nameUr
        }
    }
}

struct StudyItem: Identifiable {
    let id: Int
    let title: String
    let meta: String
    let summary: String
}

enum RelaxGuardPreset: String, CaseIterable, Identifiable {
    case gentle25, deep45, flow60, micro20
    var id: String { rawValue }

    var workMin: Int {
        switch self {
        case .gentle25: return 25
        case .deep45: return 45
        case .flow60: return 60
        case .micro20: return 20
        }
    }

    var relaxMin: Int {
        switch self {
        case .gentle25: return 5
        case .deep45: return 10
        case .flow60: return 10
        case .micro20: return 2
        }
    }

    var targetActivityId: String {
        switch self {
        case .gentle25: return "hrv-resonance"
        case .deep45: return "decompress"
        case .flow60: return "meditate"
        case .micro20: return "recharge"
        }
    }

    func title(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.gentle25, .en): return "25m → 5m HRV"
        case (.gentle25, .ar): return "25د ← 5د تنفس"
        case (.gentle25, .ur): return "25م ← 5م سانس"
        case (.deep45, .en): return "45m → 10m Calm"
        case (.deep45, .ar): return "45د ← 10د هدوء"
        case (.deep45, .ur): return "45م ← 10م راحت"
        case (.flow60, .en): return "60m → 10m Meditate"
        case (.flow60, .ar): return "60د ← 10د تأمل"
        case (.flow60, .ur): return "60م ← 10م مراقبہ"
        case (.micro20, .en): return "20m → 2m Eyes"
        case (.micro20, .ar): return "20د ← 2د عين"
        case (.micro20, .ur): return "20م ← 2م آنکھ"
        }
    }
}

struct Catalog {
    static let boxBreath = BreathPattern(
        inhaleSec: 4, holdSec: 4, exhaleSec: 4, restSec: 4,
        labelEn: "4–4–4–4 Box Breathing",
        labelAr: "تنفس الصندوق 4–4–4–4",
        labelUr: "4–4–4–4 باکس سانس"
    )
    static let hrvBreath = BreathPattern(
        inhaleSec: 5, holdSec: 0, exhaleSec: 5, restSec: 0,
        labelEn: "5–5 HRV Coherence (0.1 Hz · 6/min)",
        labelAr: "تنفس التناغم القلبي 5–5 (0.1 Hz)",
        labelUr: "5–5 متوازن سانس (0.1 Hz)"
    )
    static let calm478 = BreathPattern(
        inhaleSec: 4, holdSec: 7, exhaleSec: 8, restSec: 1,
        labelEn: "4–7–8 Calm Descent",
        labelAr: "تنفس السكينة 4–7–8",
        labelUr: "4–7–8 پرسکون سانس"
    )

    static let activities: [ActivityProfile] = [
        // FOCUS
        ActivityProfile(
            id: "deep-work", state: .focus,
            nameEn: "Deep Work", nameAr: "عمل عميق", nameUr: "گہرا کام",
            citation: "Woods et al., Comms Biology 2024 (16 Hz 200Hz–1kHz AM)",
            modHz: 16.0, endModHz: nil, descentMinutes: nil, bpm: 120,
            defaultDurationMin: 45, recommendedSoundscape: .lofi, defaultWarmth: 36,
            hasPulseRhythm: true, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),
        ActivityProfile(
            id: "adhd-boost", state: .focus,
            nameEn: "ADHD Focus", nameAr: "تركيز فائق", nameUr: "خصوصی توجہ",
            citation: "Woods 2024 High-Depth 16 Hz + Nigg et al., JAACAP 2024 (g=0.249)",
            modHz: 16.0, endModHz: nil, descentMinutes: nil, bpm: 120,
            defaultDurationMin: 25, recommendedSoundscape: .cinematic, defaultWarmth: 26,
            hasPulseRhythm: true, recommendedNeuralLevel: .high,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .pink, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),
        ActivityProfile(
            id: "gamma-clarity", state: .focus,
            nameEn: "Gamma Clarity", nameAr: "صفاء غاما", nameUr: "گیما وضاحت",
            citation: "Martorell et al., Cell 2019 (40 Hz Auditory GENUS)",
            modHz: 40.0, endModHz: nil, descentMinutes: nil, bpm: 120,
            defaultDurationMin: 30, recommendedSoundscape: .cinematic, defaultWarmth: 30,
            hasPulseRhythm: true, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),
        ActivityProfile(
            id: "creative-flow", state: .focus,
            nameEn: "Creative Flow", nameAr: "تدفق إبداعي", nameUr: "تخلیقی روانی",
            citation: "Woods et al. 2024 Exp. 3 (12–16 Hz EEG PLV)",
            modHz: 14.0, endModHz: nil, descentMinutes: nil, bpm: 105,
            defaultDurationMin: 30, recommendedSoundscape: .ambient, defaultWarmth: 32,
            hasPulseRhythm: true, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),
        ActivityProfile(
            id: "study-reading", state: .focus,
            nameEn: "Study & Read", nameAr: "دراسة وقراءة", nameUr: "مطالعہ",
            citation: "Salience Reduction EQ (US Pat. 10,653,857)",
            modHz: 12.0, endModHz: nil, descentMinutes: nil, bpm: 90,
            defaultDurationMin: 30, recommendedSoundscape: .piano, defaultWarmth: 48,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),

        // RELAX
        ActivityProfile(
            id: "hrv-resonance", state: .relax,
            nameEn: "HRV Resonance", nameAr: "توازن النبض", nameUr: "دل کی ہم آہنگی",
            citation: "Bernardi et al., Circulation 2009 (0.1 Hz 10s Mayer/HRV sync)",
            modHz: 8.0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 15, recommendedSoundscape: .piano, defaultWarmth: 50,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: true, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "decompress", state: .relax,
            nameEn: "Decompress", nameAr: "تصفية الذهن", nameUr: "ذہنی راحت",
            citation: "Alpha 8–12 Hz cortical relaxation (Woods 2024)",
            modHz: 8.0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 15, recommendedSoundscape: .ambient, defaultWarmth: 56,
            hasPulseRhythm: false, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: boxBreath
        ),
        ActivityProfile(
            id: "meditate", state: .relax,
            nameEn: "Meditate", nameAr: "تأمل وسكينة", nameUr: "مراقبہ و سکون",
            citation: "Theta 4–8 Hz meditative stillness protocol",
            modHz: 6.0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 15, recommendedSoundscape: .organic, defaultWarmth: 64,
            hasPulseRhythm: false, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: calm478
        ),
        ActivityProfile(
            id: "recharge", state: .relax,
            nameEn: "Recharge", nameAr: "استراحة", nameUr: "تازہ دم وقفہ",
            citation: "Mid-alpha 10 Hz restorative break",
            modHz: 10.0, endModHz: nil, descentMinutes: nil, bpm: 75,
            defaultDurationMin: 10, recommendedSoundscape: .piano, defaultWarmth: 44,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: hrvBreath
        ),

        // SLEEP
        ActivityProfile(
            id: "deep-sleep", state: .sleep,
            nameEn: "Deep Sleep", nameAr: "نوم عميق", nameUr: "گہری نیند",
            citation: "US Patent 10,653,857 (4.0 → 1.5 Hz Slow-Wave Delta descent)",
            modHz: 4.0, endModHz: 1.5, descentMinutes: 12, bpm: 48,
            defaultDurationMin: 60, recommendedSoundscape: .ambient, defaultWarmth: 85,
            hasPulseRhythm: false, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: calm478
        ),
        ActivityProfile(
            id: "slow-wave-memory", state: .sleep,
            nameEn: "Slow-Wave Memory", nameAr: "الموجات البطيئة", nameUr: "یادداشت نیند",
            citation: "Ngo et al., Neuron 2013 (50 ms pink-noise doublets @ 0.85 Hz)",
            modHz: 3.0, endModHz: 0.85, descentMinutes: 10, bpm: 48,
            defaultDurationMin: 60, recommendedSoundscape: .ambient, defaultWarmth: 86,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: true,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "power-nap", state: .sleep,
            nameEn: "Power Nap", nameAr: "قيلولة سريعة", nameUr: "قیلولہ",
            citation: "US Patent 10,653,857 (6→3 Hz theta rest + 90s wake lift)",
            modHz: 6.0, endModHz: 3.0, descentMinutes: 6, bpm: 52,
            defaultDurationMin: 20, recommendedSoundscape: .organic, defaultWarmth: 74,
            hasPulseRhythm: false, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: true,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "wind-down", state: .sleep,
            nameEn: "Wind-Down", nameAr: "تهدئة مسائية", nameUr: "سونے کی تیاری",
            citation: "US Patent 10,653,857 (8.0 → 3.5 Hz evening taper)",
            modHz: 8.0, endModHz: 3.5, descentMinutes: 15, bpm: 54,
            defaultDurationMin: 30, recommendedSoundscape: .piano, defaultWarmth: 76,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: false, isFullRelaxation: false, isPowerNap: false,
            breathPattern: calm478
        ),

        // SURAH AR-RAHMAN
        ActivityProfile(
            id: "rahman-full-relax", state: .rahman,
            nameEn: "Full Relaxation", nameAr: "استرخاء كامل", nameUr: "مکمل سکون",
            citation: "4 Hz Theta Waves + Dimmed Surah Ar-Rahman (J. Rel. Health 2021) + 0.1 Hz HRV",
            modHz: 4.0, endModHz: nil, descentMinutes: nil, bpm: 54,
            defaultDurationMin: 20, recommendedSoundscape: .ambient, defaultWarmth: 72,
            hasPulseRhythm: false, recommendedNeuralLevel: .medium,
            recommendedHrvSwell: true, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off,
            recommendedAmbient: [.forestRain: 0.18, .oceanWaves: 0.16],
            isRecitation: true, isFullRelaxation: true, isPowerNap: false,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "rahman-pure", state: .rahman,
            nameEn: "Pure Recitation", nameAr: "تلاوة صافية", nameUr: "خالص تلاوت",
            citation: "J. Religion & Health (2019, 2021) · Frontal alpha & BP calm",
            modHz: 0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 15, recommendedSoundscape: .ambient, defaultWarmth: 20,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [:],
            isRecitation: true, isFullRelaxation: false, isPowerNap: false,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "rahman-rain", state: .rahman,
            nameEn: "Soft Rain", nameAr: "مع مطر هادئ", nameUr: "نرم بارش",
            citation: "Surah Ar-Rahman (2021) + Nature HRV (Sci. Rep. 2017)",
            modHz: 0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 15, recommendedSoundscape: .ambient, defaultWarmth: 20,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [.forestRain: 0.24],
            isRecitation: true, isFullRelaxation: false, isPowerNap: false,
            breathPattern: hrvBreath
        ),
        ActivityProfile(
            id: "rahman-night", state: .rahman,
            nameEn: "Night Stillness", nameAr: "سكون الليل", nameUr: "رات کا سناٹا",
            citation: "Surah Ar-Rahman Recitation · Evening Tranquility",
            modHz: 0, endModHz: nil, descentMinutes: nil, bpm: 60,
            defaultDurationMin: 30, recommendedSoundscape: .ambient, defaultWarmth: 20,
            hasPulseRhythm: false, recommendedNeuralLevel: .low,
            recommendedHrvSwell: false, recommendedSlowWavePulses: false,
            recommendedStochasticNoise: .off, recommendedAmbient: [.pineWind: 0.22],
            isRecitation: true, isFullRelaxation: false, isPowerNap: false,
            breathPattern: calm478
        ),
    ]

    static let scenes: [LandscapeScene] = [
        LandscapeScene(id: "rainy-cabin", nameEn: "Rainy Cabin", nameAr: "كوخ ممطر", nameUr: "برساتی جھونپڑی",
                       layers: [.forestRain: 0.52, .campfire: 0.36]),
        LandscapeScene(id: "coastal", nameEn: "Coastal Horizon", nameAr: "أفق البحر", nameUr: "ساحلی افق",
                       layers: [.oceanWaves: 0.56, .pineWind: 0.28]),
        LandscapeScene(id: "alpine", nameEn: "Alpine Morning", nameAr: "صباح الجبال", nameUr: "پہاڑی صبح",
                       layers: [.mountainRiver: 0.48, .dawnBirds: 0.30]),
        LandscapeScene(id: "storm", nameEn: "Midnight Storm", nameAr: "عاصفة ليلية", nameUr: "رات کا طوفان",
                       layers: [.lightRain: 0.48, .thunder: 0.38]),
        LandscapeScene(id: "starlit", nameEn: "Starlit Meadow", nameAr: "مرج النجوم", nameUr: "ستاروں بھرا میدان",
                       layers: [.nightCrickets: 0.42, .pineWind: 0.30]),
    ]

    static let studies: [StudyItem] = [
        StudyItem(id: 1, title: "1. Band-Limited 16 Hz Beta AM · Woods et al., Communications Biology (2024)",
                  meta: "PMC11499863 · NSF #1720698 · US Pat. 11,957,467",
                  summary: "3-band crossover confines 0°-phase cosine AM strictly to 200 Hz–1 kHz on a 120 BPM grid. Drove Cohen's d = 3.74 EEG phase-locking & superior sustained attention for high-ADHD listeners (p = 0.048)."),
        StudyItem(id: 2, title: "2. 0.1 Hz HRV Cardiovascular Resonance · Bernardi et al., Circulation (2009)",
                  meta: "PMID 19569263 · American Heart Association",
                  summary: "10-second (0.10 Hz / 6 cycles/min) acoustic phrase swells synchronize Mayer blood-pressure waves, respiration, and vagal heart-rate variability."),
        StudyItem(id: 3, title: "3. Slow-Wave Sleep Pink-Noise Pulses · Ngo et al., Neuron (2013)",
                  meta: "PMID 23583623 · Born Lab · US Pat. 10,653,857",
                  summary: "50 ms 1/f pink-noise doublets (5 ms cosine ramps) at 0.85 Hz + delta descent (4.0 → 1.5 Hz) & 2.4 kHz salience dip deepen slow-wave rest."),
        StudyItem(id: 4, title: "4. Stochastic Resonance for ADHD · Nigg et al., JAACAP Meta-Analysis (2024)",
                  meta: "PMC11283987 · k=13, N=335",
                  summary: "Calibrated Pink 1/f and White noise produced a statistically significant task performance benefit for ADHD / high-inattention listeners (g = 0.249, p < 0.0001)."),
        StudyItem(id: 5, title: "5. 40 Hz Auditory Gamma Entrainment · Martorell et al., Cell (2019)",
                  meta: "PMC6774262 · MIT Picower Institute (GENUS)",
                  summary: "25 ms (40 Hz) rhythmic auditory stimulation synchronizes cortical gamma oscillations; delivered comfortably inside 200 Hz–1 kHz."),
        StudyItem(id: 6, title: "6. Naturalistic Soundscapes & Autonomic Recovery · Gould van Praag et al., Sci. Rep. (2017)",
                  meta: "PMID 28345604 · Nature Portfolio",
                  summary: "Natural rain, water, and woodland recordings boosted high-frequency HRV parasympathetic recovery and shifted default-mode attention outward."),
        StudyItem(id: 7, title: "7. Heart & Brain Modulation by Surah Ar-Rahman · J. Religion & Health (2019, 2021)",
                  meta: "PMID 28900859 · DOI 10.1007/s10943-021-01431-2",
                  summary: "Clinical studies in Pakistan reported lower systolic blood pressure, higher frontal alpha EEG power (Fp2), and calmer heartbeat-evoked potentials."),
    ]

    static func activities(for state: MentalState) -> [ActivityProfile] {
        activities.filter { $0.state == state }
    }

    static func activity(id: String) -> ActivityProfile {
        activities.first { $0.id == id } ?? activities[0]
    }

    static func trackTitle(state: MentalState, seed: Int, locale: AppLocale) -> String {
        if state == .rahman { return "سُورَةُ الرَّحْمَٰن" }
        let idx = abs(seed) % 6
        switch (state, locale) {
        case (.focus, .en): return ["Kinetic Horizon", "Amber Meridian", "Steady Current", "Parallel Lattice", "Glass Architecture", "Clear Alignment"][idx]
        case (.focus, .ar): return ["أفق السكينة", "مسار النور", "تيار هادئ", "توازن الفكر", "بناء الزجاج", "صفاء الأفق"][idx]
        case (.focus, .ur): return ["افقِ سکون", "روشن راہ", "پرسکون دھارا", "ذہنی توازن", "شفاف ترتیب", "نکھرا افق"][idx]
        case (.relax, .en): return ["Still Water", "Cedar Afternoon", "Velvet Horizon", "Open Courtyard", "Soft Drift", "Harbor Light"][idx]
        case (.relax, .ar): return ["ماء ساكن", "ظل الأرز", "أفق مخملي", "فناء الهدوء", "نسيم لطيف", "ضوء المرفأ"][idx]
        case (.relax, .ur): return ["ٹھہرا پانی", "دیودار کی چھاؤں", "مخملی شام", "کھلا آنگن", "نرم جھونکا", "ساحل کی روشنی"][idx]
        case (.sleep, .en): return ["Midnight Tide", "Deep Lantern", "Velvet Nocturne", "Slow Orbit", "Lunar Drift", "Silent Estuary"][idx]
        case (.sleep, .ar): return ["مدّ منتصف الليل", "فانوس السكون", "سجى الليل", "مدار بطيء", "نور القمر", "خليج الصمت"][idx]
        case (.sleep, .ur): return ["آدھی رات کی لہر", "رات کی قندیل", "سَجَى کی خاموشی", "دھیما مدار", "نرم چاند", "خاموش جھیل"][idx]
        default: return "سُورَةُ الرَّحْمَٰن"
        }
    }

    static func sanctuaryCues(_ locale: AppLocale) -> [String] {
        switch locale {
        case .en:
            return [
                "Unclench your jaw and soften your gaze",
                "Drop your shoulders slowly with each exhale",
                "Follow the gentle 5–5 breath rhythm",
                "Rest in stillness — nothing else needs your attention",
            ]
        case .ar:
            return [
                "أرخِ كتفيك واترك التوتر يتلاشى مع كل زفير",
                "تنفّس ببطء وعمق على إيقاع السكينة 5–5",
                "أغلق عينيك وتدبّر الآيات بطمأنينة وهدوء",
                "دع قلبك يسكن — هذه اللحظة لراحتك فقط",
            ]
        case .ur:
            return [
                "اپنے کندھے ڈھیلے چھوڑیں اور ہر سانس کے ساتھ تھکاوٹ نکالیں",
                "آہستگی سے 5–5 کی پرسکون لہر کے ساتھ سانس لیں",
                "آنکھیں بند کر کے آیات کی ٹھنڈک اور سکون محسوس کریں",
                "اس لمحے میں صرف راحت ہے — باقی سب فکریں چھوڑ دیں",
            ]
        }
    }
}
