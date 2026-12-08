package io.github.saadmsft.sajaa.model

import androidx.compose.ui.graphics.Color

enum class AppLocale(val shortLabel: String, val isRtl: Boolean) {
    EN("EN", false),
    AR("عربي", true),
    UR("اردو", true)
}

enum class MentalState(
    val colorA: Color,
    val colorB: Color,
    val colorC: Color
) {
    FOCUS(Color(0xFF6366F1), Color(0xFF22D3EE), Color(0xFFA855F7)),
    RELAX(Color(0xFF10B981), Color(0xFF2DD4BF), Color(0xFFF59E0B)),
    SLEEP(Color(0xFF7C3AED), Color(0xFFEC4899), Color(0xFF3B82F6)),
    RAHMAN(Color(0xFF059669), Color(0xFFF59E0B), Color(0xFF14B8A6));

    fun label(locale: AppLocale): String = when (this) {
        FOCUS -> when (locale) { AppLocale.EN -> "Focus"; AppLocale.AR -> "تركيز"; AppLocale.UR -> "توجہ" }
        RELAX -> when (locale) { AppLocale.EN -> "Relax"; AppLocale.AR -> "استرخاء"; AppLocale.UR -> "سکون" }
        SLEEP -> when (locale) { AppLocale.EN -> "Sleep"; AppLocale.AR -> "نوم"; AppLocale.UR -> "نیند" }
        RAHMAN -> when (locale) { AppLocale.EN -> "Surah Rahman"; AppLocale.AR -> "سورة الرحمن"; AppLocale.UR -> "سورۃ الرحمٰن" }
    }
}

enum class NeuralLevel(val amDepth: Float, val depthPct: Int, val binauralGain: Float) {
    LOW(0.18f, 18, 0.032f),
    MEDIUM(0.34f, 34, 0.052f),
    HIGH(0.54f, 54, 0.072f);

    fun label(locale: AppLocale): String = when (this) {
        LOW -> when (locale) { AppLocale.EN -> "Low"; AppLocale.AR -> "خفيف"; AppLocale.UR -> "ہلکا" }
        MEDIUM -> when (locale) { AppLocale.EN -> "Medium"; AppLocale.AR -> "متوسط"; AppLocale.UR -> "درمیانہ" }
        HIGH -> when (locale) { AppLocale.EN -> "High"; AppLocale.AR -> "قوي"; AppLocale.UR -> "تیز" }
    }
}

enum class ModRateOverride(val hzValue: Double?) {
    AUTO(null),
    OFF(0.0),
    HZ8(8.0),
    HZ16(16.0),
    HZ32(32.0),
    HZ40(40.0);

    fun label(locale: AppLocale): String = when (this) {
        AUTO -> when (locale) { AppLocale.EN -> "Auto"; AppLocale.AR -> "تلقائي"; AppLocale.UR -> "خودکار" }
        OFF -> when (locale) { AppLocale.EN -> "Off"; AppLocale.AR -> "إيقاف"; AppLocale.UR -> "بند" }
        HZ8 -> "8 Hz"
        HZ16 -> "16 Hz"
        HZ32 -> "32 Hz"
        HZ40 -> "40 Hz"
    }
}

enum class StochasticNoiseType {
    OFF, PINK, WHITE;

    fun label(locale: AppLocale): String = when (this) {
        OFF -> when (locale) { AppLocale.EN -> "Off"; AppLocale.AR -> "إيقاف"; AppLocale.UR -> "بند" }
        PINK -> when (locale) { AppLocale.EN -> "Pink 1/f"; AppLocale.AR -> "وردي 1/f"; AppLocale.UR -> "پنک 1/f" }
        WHITE -> when (locale) { AppLocale.EN -> "White"; AppLocale.AR -> "أبيض"; AppLocale.UR -> "وائٹ" }
    }
}

enum class SoundscapeId {
    LOFI, AMBIENT, PIANO, CINEMATIC, ORGANIC;

    fun label(locale: AppLocale): String = when (this) {
        LOFI -> when (locale) { AppLocale.EN -> "Lo-Fi Electronic"; AppLocale.AR -> "لو-فاي إلكتروني"; AppLocale.UR -> "لو-فائی" }
        AMBIENT -> when (locale) { AppLocale.EN -> "Atmospheric"; AppLocale.AR -> "أجواء سحابية"; AppLocale.UR -> "ایمبیئنٹ" }
        PIANO -> when (locale) { AppLocale.EN -> "Felt Piano"; AppLocale.AR -> "بيانو ناعم"; AppLocale.UR -> "نرم پیانو" }
        CINEMATIC -> when (locale) { AppLocale.EN -> "Cinematic Synth"; AppLocale.AR -> "سينث سينمائي"; AppLocale.UR -> "سنیماٹک" }
        ORGANIC -> when (locale) { AppLocale.EN -> "Organic Minimal"; AppLocale.AR -> "عضوي هادئ"; AppLocale.UR -> "آرگینک" }
    }
}

enum class VisualizerMode {
    ORB, SPECTRUM, BREATH, RIBBON;

    fun label(locale: AppLocale): String = when (this) {
        ORB -> when (locale) { AppLocale.EN -> "Orb"; AppLocale.AR -> "هالة"; AppLocale.UR -> "ہالہ" }
        SPECTRUM -> when (locale) { AppLocale.EN -> "Spectrum"; AppLocale.AR -> "طيف"; AppLocale.UR -> "طیف" }
        BREATH -> when (locale) { AppLocale.EN -> "Breath"; AppLocale.AR -> "تنفس"; AppLocale.UR -> "سانس" }
        RIBBON -> when (locale) { AppLocale.EN -> "Ribbon"; AppLocale.AR -> "موجة"; AppLocale.UR -> "لہر" }
    }
}

enum class AmbientLayerId(val key: String, val stockPath: String?) {
    FOREST_RAIN("forest-rain", "rain/rain-on-leaves.mp3"),
    LIGHT_RAIN("light-rain", "rain/light-rain.mp3"),
    OCEAN_WAVES("ocean-waves", "nature/waves.mp3"),
    MOUNTAIN_RIVER("mountain-river", "nature/river.mp3"),
    PINE_WIND("pine-wind", "nature/wind-in-trees.mp3"),
    DAWN_BIRDS("dawn-birds", "animals/birds.mp3"),
    NIGHT_CRICKETS("night-crickets", "animals/crickets.mp3"),
    CAMPFIRE("campfire", "nature/campfire.mp3"),
    THUNDER("thunder", "rain/thunder.mp3"),
    BROWN_NOISE("brown-noise", null);

    val stockUrl: String?
        get() = stockPath?.let { "https://cdn.jsdelivr.net/gh/remvze/moodist@main/public/sounds/$it" }

    fun label(locale: AppLocale): String = when (this) {
        FOREST_RAIN -> when (locale) { AppLocale.EN -> "Forest Rain"; AppLocale.AR -> "مطر الغابة"; AppLocale.UR -> "جنگل کی بارش" }
        LIGHT_RAIN -> when (locale) { AppLocale.EN -> "Gentle Rain"; AppLocale.AR -> "مطر هادئ"; AppLocale.UR -> "ہلکی بارش" }
        OCEAN_WAVES -> when (locale) { AppLocale.EN -> "Ocean Waves"; AppLocale.AR -> "أمواج البحر"; AppLocale.UR -> "سمندری لہریں" }
        MOUNTAIN_RIVER -> when (locale) { AppLocale.EN -> "Mountain River"; AppLocale.AR -> "نهر جبلي"; AppLocale.UR -> "پہاڑی ندی" }
        PINE_WIND -> when (locale) { AppLocale.EN -> "Pine Wind"; AppLocale.AR -> "ريح الصنوبر"; AppLocale.UR -> "صنوبر کی ہوا" }
        DAWN_BIRDS -> when (locale) { AppLocale.EN -> "Forest Birds"; AppLocale.AR -> "عصافير الفجر"; AppLocale.UR -> "صبح کے پرندے" }
        NIGHT_CRICKETS -> when (locale) { AppLocale.EN -> "Night Meadow"; AppLocale.AR -> "سكون الليل"; AppLocale.UR -> "رات کا سناٹا" }
        CAMPFIRE -> when (locale) { AppLocale.EN -> "Campfire"; AppLocale.AR -> "نار الموقد"; AppLocale.UR -> "الاؤ کی گرمی" }
        THUNDER -> when (locale) { AppLocale.EN -> "Distant Thunder"; AppLocale.AR -> "رعد بعيد"; AppLocale.UR -> "دور کی گرج" }
        BROWN_NOISE -> when (locale) { AppLocale.EN -> "Warm Brown Noise"; AppLocale.AR -> "ضوضاء بنية"; AppLocale.UR -> "براؤن نوائز" }
    }
}

enum class LandscapeLoadStatus { IDLE, LOADING, STOCK_HD, SYNTH }

data class BreathPattern(
    val inhaleSec: Double,
    val holdSec: Double,
    val exhaleSec: Double,
    val restSec: Double,
    val labelEn: String,
    val labelAr: String,
    val labelUr: String
) {
    fun label(locale: AppLocale) = when (locale) {
        AppLocale.EN -> labelEn
        AppLocale.AR -> labelAr
        AppLocale.UR -> labelUr
    }
}

data class ActivityProfile(
    val id: String,
    val state: MentalState,
    val nameEn: String,
    val nameAr: String,
    val nameUr: String,
    val citation: String,
    val modHz: Double,
    val endModHz: Double? = null,
    val descentMinutes: Double? = null,
    val bpm: Double,
    val defaultDurationMin: Int,
    val recommendedSoundscape: SoundscapeId,
    val defaultWarmth: Float,
    val hasPulseRhythm: Boolean = false,
    val recommendedNeuralLevel: NeuralLevel = NeuralLevel.MEDIUM,
    val recommendedHrvSwell: Boolean = false,
    val recommendedSlowWavePulses: Boolean = false,
    val recommendedStochasticNoise: StochasticNoiseType = StochasticNoiseType.OFF,
    val recommendedAmbient: Map<AmbientLayerId, Float> = emptyMap(),
    val isRecitation: Boolean = false,
    val isFullRelaxation: Boolean = false,
    val isPowerNap: Boolean = false,
    val breathPattern: BreathPattern
) {
    fun name(locale: AppLocale) = when (locale) {
        AppLocale.EN -> nameEn
        AppLocale.AR -> nameAr
        AppLocale.UR -> nameUr
    }
}

data class LandscapeScene(
    val id: String,
    val nameEn: String,
    val nameAr: String,
    val nameUr: String,
    val layers: Map<AmbientLayerId, Float>
) {
    fun name(locale: AppLocale) = when (locale) {
        AppLocale.EN -> nameEn
        AppLocale.AR -> nameAr
        AppLocale.UR -> nameUr
    }
}

enum class RelaxGuardPreset(val workMin: Int, val relaxMin: Int, val targetActivityId: String) {
    GENTLE_25(25, 5, "hrv-resonance"),
    DEEP_45(45, 10, "decompress"),
    FLOW_60(60, 10, "meditate"),
    MICRO_20(20, 2, "recharge");

    fun label(locale: AppLocale) = when (this) {
        GENTLE_25 -> when (locale) { AppLocale.EN -> "25m → 5m HRV"; AppLocale.AR -> "25د ← 5د تنفس"; AppLocale.UR -> "25م ← 5م سانس" }
        DEEP_45 -> when (locale) { AppLocale.EN -> "45m → 10m Calm"; AppLocale.AR -> "45د ← 10د هدوء"; AppLocale.UR -> "45م ← 10م راحت" }
        FLOW_60 -> when (locale) { AppLocale.EN -> "60m → 10m Meditate"; AppLocale.AR -> "60د ← 10د تأمل"; AppLocale.UR -> "60م ← 10م مراقبہ" }
        MICRO_20 -> when (locale) { AppLocale.EN -> "20m → 2m Eyes"; AppLocale.AR -> "20د ← 2د عين"; AppLocale.UR -> "20م ← 2م آنکھ" }
    }
}

data class StudyItem(val title: String, val meta: String, val summary: String)

object Catalog {
    val boxBreath = BreathPattern(4.0, 4.0, 4.0, 4.0, "4–4–4–4 Box Breathing", "تنفس الصندوق 4–4–4–4", "4–4–4–4 باکس سانس")
    val hrvBreath = BreathPattern(5.0, 0.0, 5.0, 0.0, "5–5 HRV Coherence (0.1 Hz)", "تنفس التناغم القلبي 5–5", "5–5 متوازن سانس (0.1 Hz)")
    val calm478 = BreathPattern(4.0, 7.0, 8.0, 1.0, "4–7–8 Calm Descent", "تنفس السكينة 4–7–8", "4–7–8 پرسکون سانس")

    val activities: List<ActivityProfile> = listOf(
        // FOCUS
        ActivityProfile("deep-work", MentalState.FOCUS, "Deep Work", "عمل عميق", "گہرا کام",
            "Woods et al., Comms Biology 2024 (16 Hz 200Hz–1kHz AM)", 16.0, bpm = 120.0,
            defaultDurationMin = 45, recommendedSoundscape = SoundscapeId.LOFI, defaultWarmth = 36f,
            hasPulseRhythm = true, breathPattern = boxBreath),
        ActivityProfile("adhd-boost", MentalState.FOCUS, "ADHD Focus", "تركيز فائق", "خصوصی توجہ",
            "Woods 2024 16 Hz High + Nigg et al., JAACAP 2024 (g=0.249)", 16.0, bpm = 120.0,
            defaultDurationMin = 25, recommendedSoundscape = SoundscapeId.CINEMATIC, defaultWarmth = 26f,
            hasPulseRhythm = true, recommendedNeuralLevel = NeuralLevel.HIGH,
            recommendedStochasticNoise = StochasticNoiseType.PINK, breathPattern = boxBreath),
        ActivityProfile("gamma-clarity", MentalState.FOCUS, "Gamma Clarity", "صفاء غاما", "گیما وضاحت",
            "Martorell et al., Cell 2019 (40 Hz Auditory GENUS)", 40.0, bpm = 120.0,
            defaultDurationMin = 30, recommendedSoundscape = SoundscapeId.CINEMATIC, defaultWarmth = 30f,
            hasPulseRhythm = true, breathPattern = boxBreath),
        ActivityProfile("creative-flow", MentalState.FOCUS, "Creative Flow", "تدفق إبداعي", "تخلیقی روانی",
            "Woods et al. 2024 Exp. 3 (12–16 Hz EEG PLV)", 14.0, bpm = 105.0,
            defaultDurationMin = 30, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 32f,
            hasPulseRhythm = true, breathPattern = boxBreath),
        ActivityProfile("study-reading", MentalState.FOCUS, "Study & Read", "دراسة وقراءة", "مطالعہ",
            "Salience Reduction EQ (US Pat. 10,653,857)", 12.0, bpm = 90.0,
            defaultDurationMin = 30, recommendedSoundscape = SoundscapeId.PIANO, defaultWarmth = 48f,
            recommendedNeuralLevel = NeuralLevel.LOW, breathPattern = boxBreath),

        // RELAX
        ActivityProfile("hrv-resonance", MentalState.RELAX, "HRV Resonance", "توازن النبض", "دل کی ہم آہنگی",
            "Bernardi et al., Circulation 2009 (0.1 Hz 10s Mayer/HRV sync)", 8.0, bpm = 60.0,
            defaultDurationMin = 15, recommendedSoundscape = SoundscapeId.PIANO, defaultWarmth = 50f,
            recommendedNeuralLevel = NeuralLevel.LOW, recommendedHrvSwell = true, breathPattern = hrvBreath),
        ActivityProfile("decompress", MentalState.RELAX, "Decompress", "تصفية الذهن", "ذہنی راحت",
            "Alpha 8–12 Hz cortical relaxation (Woods 2024)", 8.0, bpm = 60.0,
            defaultDurationMin = 15, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 56f,
            breathPattern = boxBreath),
        ActivityProfile("meditate", MentalState.RELAX, "Meditate", "تأمل وسكينة", "مراقبہ و سکون",
            "Theta 4–8 Hz meditative stillness protocol", 6.0, bpm = 60.0,
            defaultDurationMin = 15, recommendedSoundscape = SoundscapeId.ORGANIC, defaultWarmth = 64f,
            breathPattern = calm478),
        ActivityProfile("recharge", MentalState.RELAX, "Recharge", "استراحة", "تازہ دم وقفہ",
            "Mid-alpha 10 Hz restorative break", 10.0, bpm = 75.0,
            defaultDurationMin = 10, recommendedSoundscape = SoundscapeId.PIANO, defaultWarmth = 44f,
            recommendedNeuralLevel = NeuralLevel.LOW, breathPattern = hrvBreath),

        // SLEEP
        ActivityProfile("deep-sleep", MentalState.SLEEP, "Deep Sleep", "نوم عميق", "گہری نیند",
            "US Patent 10,653,857 (4.0 → 1.5 Hz Slow-Wave Delta descent)", 4.0, endModHz = 1.5, descentMinutes = 12.0,
            bpm = 48.0, defaultDurationMin = 60, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 85f,
            breathPattern = calm478),
        ActivityProfile("slow-wave-memory", MentalState.SLEEP, "Slow-Wave Memory", "الموجات البطيئة", "یادداشت نیند",
            "Ngo et al., Neuron 2013 (50 ms pink-noise doublets @ 0.85 Hz)", 3.0, endModHz = 0.85, descentMinutes = 10.0,
            bpm = 48.0, defaultDurationMin = 60, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 86f,
            recommendedNeuralLevel = NeuralLevel.LOW, recommendedSlowWavePulses = true, breathPattern = hrvBreath),
        ActivityProfile("power-nap", MentalState.SLEEP, "Power Nap", "قيلولة سريعة", "قیلولہ",
            "US Patent 10,653,857 (6→3 Hz theta rest + 90s wake lift)", 6.0, endModHz = 3.0, descentMinutes = 6.0,
            bpm = 52.0, defaultDurationMin = 20, recommendedSoundscape = SoundscapeId.ORGANIC, defaultWarmth = 74f,
            isPowerNap = true, breathPattern = hrvBreath),
        ActivityProfile("wind-down", MentalState.SLEEP, "Wind-Down", "تهدئة مسائية", "سونے کی تیاری",
            "US Patent 10,653,857 (8.0 → 3.5 Hz evening taper)", 8.0, endModHz = 3.5, descentMinutes = 15.0,
            bpm = 54.0, defaultDurationMin = 30, recommendedSoundscape = SoundscapeId.PIANO, defaultWarmth = 76f,
            recommendedNeuralLevel = NeuralLevel.LOW, breathPattern = calm478),

        // SURAH AR-RAHMAN
        ActivityProfile("rahman-full-relax", MentalState.RAHMAN, "Full Relaxation", "استرخاء كامل", "مکمل سکون",
            "4 Hz Theta Waves + Dimmed Surah Ar-Rahman (J. Rel. Health 2021) + 0.1 Hz HRV", 4.0, bpm = 54.0,
            defaultDurationMin = 20, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 72f,
            recommendedNeuralLevel = NeuralLevel.MEDIUM, recommendedHrvSwell = true,
            recommendedAmbient = mapOf(AmbientLayerId.FOREST_RAIN to 0.18f, AmbientLayerId.OCEAN_WAVES to 0.16f),
            isRecitation = true, isFullRelaxation = true, breathPattern = hrvBreath),
        ActivityProfile("rahman-pure", MentalState.RAHMAN, "Pure Recitation", "تلاوة صافية", "خالص تلاوت",
            "J. Religion & Health (2019, 2021) · Frontal alpha & BP calm", 0.0, bpm = 60.0,
            defaultDurationMin = 15, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 20f,
            recommendedNeuralLevel = NeuralLevel.LOW, isRecitation = true, breathPattern = hrvBreath),
        ActivityProfile("rahman-rain", MentalState.RAHMAN, "Soft Rain", "مع مطر هادئ", "نرم بارش",
            "Surah Ar-Rahman (2021) + Nature HRV (Sci. Rep. 2017)", 0.0, bpm = 60.0,
            defaultDurationMin = 15, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 20f,
            recommendedNeuralLevel = NeuralLevel.LOW,
            recommendedAmbient = mapOf(AmbientLayerId.FOREST_RAIN to 0.24f),
            isRecitation = true, breathPattern = hrvBreath),
        ActivityProfile("rahman-night", MentalState.RAHMAN, "Night Stillness", "سكون الليل", "رات کا سناٹا",
            "Surah Ar-Rahman Recitation · Evening Tranquility", 0.0, bpm = 60.0,
            defaultDurationMin = 30, recommendedSoundscape = SoundscapeId.AMBIENT, defaultWarmth = 20f,
            recommendedNeuralLevel = NeuralLevel.LOW,
            recommendedAmbient = mapOf(AmbientLayerId.PINE_WIND to 0.22f),
            isRecitation = true, breathPattern = calm478)
    )

    val scenes: List<LandscapeScene> = listOf(
        LandscapeScene("rainy-cabin", "Rainy Cabin", "كوخ ممطر", "برساتی جھونپڑی",
            mapOf(AmbientLayerId.FOREST_RAIN to 0.52f, AmbientLayerId.CAMPFIRE to 0.36f)),
        LandscapeScene("coastal", "Coastal Horizon", "أفق البحر", "ساحلی افق",
            mapOf(AmbientLayerId.OCEAN_WAVES to 0.56f, AmbientLayerId.PINE_WIND to 0.28f)),
        LandscapeScene("alpine", "Alpine Morning", "صباح الجبال", "پہاڑی صبح",
            mapOf(AmbientLayerId.MOUNTAIN_RIVER to 0.48f, AmbientLayerId.DAWN_BIRDS to 0.30f)),
        LandscapeScene("storm", "Midnight Storm", "عاصفة ليلية", "رات کا طوفان",
            mapOf(AmbientLayerId.LIGHT_RAIN to 0.48f, AmbientLayerId.THUNDER to 0.38f)),
        LandscapeScene("starlit", "Starlit Meadow", "مرج النجوم", "ستاروں بھرا میدان",
            mapOf(AmbientLayerId.NIGHT_CRICKETS to 0.42f, AmbientLayerId.PINE_WIND to 0.30f))
    )

    val studies: List<StudyItem> = listOf(
        StudyItem("1. Band-Limited 16 Hz Beta AM · Woods et al., Communications Biology (2024)",
            "PMC11499863 · NSF #1720698 · US Pat. 11,957,467",
            "3-band crossover confines 0°-phase cosine AM strictly to 200 Hz–1 kHz on a 120 BPM grid. Drove Cohen's d = 3.74 EEG phase-locking & superior sustained attention for high-ADHD listeners (p = 0.048)."),
        StudyItem("2. 0.1 Hz HRV Cardiovascular Resonance · Bernardi et al., Circulation (2009)",
            "PMID 19569263 · American Heart Association",
            "10-second (0.10 Hz / 6 cycles/min) acoustic phrase swells synchronize Mayer blood-pressure waves, respiration, and vagal HRV."),
        StudyItem("3. Slow-Wave Sleep Pink-Noise Pulses · Ngo et al., Neuron (2013)",
            "PMID 23583623 · Born Lab · US Pat. 10,653,857",
            "50 ms 1/f pink-noise doublets (5 ms cosine ramps) at 0.85 Hz + delta descent (4.0 → 1.5 Hz) & 2.4 kHz salience dip deepen slow-wave rest."),
        StudyItem("4. Stochastic Resonance for ADHD · Nigg et al., JAACAP Meta-Analysis (2024)",
            "PMC11283987 · k=13, N=335",
            "Calibrated Pink 1/f and White noise produced a statistically significant task performance benefit for ADHD / high-inattention listeners (g = 0.249, p < 0.0001)."),
        StudyItem("5. 40 Hz Auditory Gamma Entrainment · Martorell et al., Cell (2019)",
            "PMC6774262 · MIT Picower Institute (GENUS)",
            "25 ms (40 Hz) rhythmic auditory stimulation synchronizes cortical gamma oscillations; delivered smoothly inside 200 Hz–1 kHz."),
        StudyItem("6. Naturalistic Soundscapes & Autonomic Recovery · Gould van Praag et al., Sci. Rep. (2017)",
            "PMID 28345604 · Nature Portfolio",
            "Natural rain, water, and woodland recordings boosted high-frequency HRV parasympathetic recovery and outward attentional focus."),
        StudyItem("7. Heart & Brain Modulation by Surah Ar-Rahman · J. Religion & Health (2019, 2021)",
            "PMID 28900859 · DOI 10.1007/s10943-021-01431-2",
            "Clinical studies in Pakistan reported lower systolic blood pressure, higher frontal alpha EEG power (Fp2), and calmer heartbeat-evoked potentials.")
    )

    fun activitiesFor(state: MentalState) = activities.filter { it.state == state }
    fun activityById(id: String) = activities.firstOrNull { it.id == id } ?: activities.first()

    fun trackTitle(state: MentalState, seed: Int, locale: AppLocale): String {
        if (state == MentalState.RAHMAN) return "سُورَةُ الرَّحْمَٰن"
        val i = kotlin.math.abs(seed) % 5
        return when (state) {
            MentalState.FOCUS -> when (locale) {
                AppLocale.EN -> listOf("Kinetic Horizon", "Amber Meridian", "Steady Current", "Parallel Lattice", "Clear Alignment")[i]
                AppLocale.AR -> listOf("أفق السكينة", "مسار النور", "تيار هادئ", "توازن الفكر", "صفاء الأفق")[i]
                AppLocale.UR -> listOf("افقِ سکون", "روشن راہ", "پرسکون دھارا", "ذہنی توازن", "نکھرا افق")[i]
            }
            MentalState.RELAX -> when (locale) {
                AppLocale.EN -> listOf("Still Water", "Cedar Afternoon", "Velvet Horizon", "Open Courtyard", "Harbor Light")[i]
                AppLocale.AR -> listOf("ماء ساكن", "ظل الأرز", "أفق مخملي", "فناء الهدوء", "ضوء المرفأ")[i]
                AppLocale.UR -> listOf("ٹھہرا پانی", "دیودار کی چھاؤں", "مخملی شام", "کھلا آنگن", "ساحل کی روشنی")[i]
            }
            MentalState.SLEEP -> when (locale) {
                AppLocale.EN -> listOf("Midnight Tide", "Deep Lantern", "Velvet Nocturne", "Slow Orbit", "Lunar Drift")[i]
                AppLocale.AR -> listOf("مدّ منتصف الليل", "فانوس السكون", "سجى الليل", "مدار بطيء", "نور القمر")[i]
                AppLocale.UR -> listOf("آدھی رات کی لہر", "رات کی قندیل", "سَجَى کی خاموشی", "دھیما مدار", "نرم چاند")[i]
            }
            MentalState.RAHMAN -> "سُورَةُ الرَّحْمَٰن"
        }
    }

    fun sanctuaryCues(locale: AppLocale): List<String> = when (locale) {
        AppLocale.EN -> listOf(
            "Unclench your jaw and soften your gaze",
            "Drop your shoulders slowly with each exhale",
            "Follow the gentle 5–5 breath rhythm",
            "Rest in stillness — nothing else needs your attention"
        )
        AppLocale.AR -> listOf(
            "أرخِ كتفيك واترك التوتر يتلاشى مع كل زفير",
            "تنفّس ببطء وعمق على إيقاع السكينة 5–5",
            "أغلق عينيك وتدبّر الآيات بطمأنينة وهدوء",
            "دع قلبك يسكن — هذه اللحظة لراحتك فقط"
        )
        AppLocale.UR -> listOf(
            "اپنے کندھے ڈھیلے چھوڑیں اور ہر سانس کے ساتھ تھکاوٹ نکالیں",
            "آہستگی سے 5–5 کی پرسکون لہر کے ساتھ سانس لیں",
            "آنکھیں بند کر کے آیات کی ٹھنڈک اور سکون محسوس کریں",
            "اس لمحے میں صرف راحت ہے — باقی سب فکریں چھوڑ دیں"
        )
    }
}
