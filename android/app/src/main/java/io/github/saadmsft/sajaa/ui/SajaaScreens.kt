package io.github.saadmsft.sajaa.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.MenuBook
import androidx.compose.material.icons.automirrored.rounded.VolumeOff
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.CloseFullscreen
import androidx.compose.material.icons.rounded.Forest
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.OpenInFull
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.github.saadmsft.sajaa.model.AmbientLayerId
import io.github.saadmsft.sajaa.model.AppLocale
import io.github.saadmsft.sajaa.model.Catalog
import io.github.saadmsft.sajaa.model.LandscapeLoadStatus
import io.github.saadmsft.sajaa.model.MentalState
import io.github.saadmsft.sajaa.model.ModRateOverride
import io.github.saadmsft.sajaa.model.NeuralLevel
import io.github.saadmsft.sajaa.model.RelaxGuardPreset
import io.github.saadmsft.sajaa.model.SoundscapeId
import io.github.saadmsft.sajaa.model.StochasticNoiseType
import io.github.saadmsft.sajaa.state.GuardPhase
import io.github.saadmsft.sajaa.state.SajaaUiState
import io.github.saadmsft.sajaa.state.SajaaViewModel
import java.util.Locale
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.roundToInt

enum class NavTab(val icon: ImageVector) {
    PLAYER(Icons.Rounded.GraphicEq),
    LANDSCAPES(Icons.Rounded.Forest),
    NEURAL(Icons.Rounded.Tune),
    TIMER(Icons.Rounded.Timer);

    fun label(locale: AppLocale) = when (this) {
        PLAYER -> when (locale) { AppLocale.EN -> "Player"; AppLocale.AR -> "المشغّل"; AppLocale.UR -> "پلیئر" }
        LANDSCAPES -> when (locale) { AppLocale.EN -> "Landscapes"; AppLocale.AR -> "الطبيعة"; AppLocale.UR -> "مناظر" }
        NEURAL -> when (locale) { AppLocale.EN -> "Neural Lab"; AppLocale.AR -> "المختبر"; AppLocale.UR -> "نیورل" }
        TIMER -> when (locale) { AppLocale.EN -> "Relax Guard"; AppLocale.AR -> "المؤقت"; AppLocale.UR -> "ٹائمر" }
    }
}

private fun formatMmSs(seconds: Double): String {
    val s = max(0, ceil(seconds).toInt())
    return String.format(Locale.US, "%02d:%02d", s / 60, s % 60)
}

private fun stateIcon(st: MentalState): ImageVector = when (st) {
    MentalState.FOCUS -> Icons.Rounded.Psychology
    MentalState.RELAX -> Icons.Rounded.Air
    MentalState.SLEEP -> Icons.Rounded.Bedtime
    MentalState.RAHMAN -> Icons.AutoMirrored.Rounded.MenuBook
}

@Composable
fun SajaaRootApp(vm: SajaaViewModel) {
    val state by vm.uiState.collectAsState()
    var selectedTab by remember { mutableStateOf(NavTab.PLAYER) }
    var showStudiesDialog by remember { mutableStateOf(false) }

    val layoutDir = if (state.locale.isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr

    CompositionLocalProvider(LocalLayoutDirection provides layoutDir) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFF050712))
        ) {
            // Adaptive Cosmic Aurora Backdrop
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.radialGradient(
                            colors = listOf(state.mentalState.colorA.copy(alpha = 0.34f), Color.Transparent),
                            center = Offset(220f, 260f),
                            radius = 780f
                        )
                    )
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.radialGradient(
                            colors = listOf(state.mentalState.colorB.copy(alpha = 0.24f), Color.Transparent),
                            center = Offset(880f, 920f),
                            radius = 760f
                        )
                    )
            )

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
            ) {
                TopGlassHeader(state = state, vm = vm)

                if (state.zenMode) {
                    ZenSanctuaryScreen(state = state, vm = vm, modifier = Modifier.weight(1f))
                } else {
                    Box(modifier = Modifier.weight(1f)) {
                        when (selectedTab) {
                            NavTab.PLAYER -> PlayerScreen(state, vm) { showStudiesDialog = true }
                            NavTab.LANDSCAPES -> LandscapesScreen(state, vm)
                            NavTab.NEURAL -> NeuralLabScreen(state, vm)
                            NavTab.TIMER -> TimerGuardScreen(state, vm) { showStudiesDialog = true }
                        }
                    }
                }
            }

            if (!state.zenMode) {
                FloatingBottomNav(
                    selected = selectedTab,
                    state = state,
                    onSelect = { selectedTab = it },
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .navigationBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }

            state.toastMessage?.let { msg ->
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .navigationBarsPadding()
                        .padding(bottom = 86.dp)
                        .clip(CircleShape)
                        .background(Color(0xE610162D))
                        .border(1.dp, state.mentalState.colorB.copy(alpha = 0.5f), CircleShape)
                        .padding(horizontal = 16.dp, vertical = 9.dp)
                ) {
                    Text(msg, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (showStudiesDialog) {
            StudiesDialog(state = state, onDismiss = { showStudiesDialog = false })
        }
    }
}

@Composable
private fun TopGlassHeader(state: SajaaUiState, vm: SajaaViewModel) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 8.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, Color.White.copy(alpha = 0.13f), CircleShape)
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(CircleShape)
                    .background(Brush.linearGradient(listOf(state.mentalState.colorA, state.mentalState.colorB))),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Rounded.GraphicEq, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
            }
            Text(
                text = if (state.locale == AppLocale.EN) "Sa'jaa سَجَى" else "سَجَى",
                color = Color.White,
                fontSize = if (state.locale == AppLocale.EN) 16.sp else 20.sp,
                fontWeight = FontWeight.Bold
            )
        }

        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.08f))
                        .border(1.dp, Color.White.copy(alpha = 0.12f), CircleShape)
                        .padding(2.dp),
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    AppLocale.entries.forEach { loc ->
                        val active = state.locale == loc
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(if (active) Color.White else Color.Transparent)
                                .clickable { vm.setLocale(loc) }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text(
                                loc.shortLabel,
                                color = if (active) Color.Black else Color.White.copy(alpha = 0.72f),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }

            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(
                        if (state.zenMode) Brush.linearGradient(listOf(state.mentalState.colorA, state.mentalState.colorB))
                        else Brush.linearGradient(listOf(Color.White.copy(alpha = 0.09f), Color.White.copy(alpha = 0.09f)))
                    )
                    .border(1.dp, Color.White.copy(alpha = 0.15f), CircleShape)
                    .clickable { vm.toggleZenMode() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (state.zenMode) Icons.Rounded.CloseFullscreen else Icons.Rounded.OpenInFull,
                    contentDescription = "Zen mode",
                    tint = Color.White,
                    modifier = Modifier.size(16.dp)
                )
            }
        }
    }
}

@Composable
private fun PlayerScreen(state: SajaaUiState, vm: SajaaViewModel, onOpenStudies: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp)
            .padding(bottom = 104.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Mental State Pills
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            MentalState.entries.forEach { st ->
                val active = state.mentalState == st
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(
                            if (active) Brush.horizontalGradient(listOf(st.colorA, st.colorB))
                            else Brush.horizontalGradient(listOf(Color.White.copy(alpha = 0.06f), Color.White.copy(alpha = 0.06f)))
                        )
                        .border(1.dp, if (active) Color.White.copy(alpha = 0.25f) else Color.White.copy(alpha = 0.12f), CircleShape)
                        .clickable { vm.selectMentalState(st) }
                        .padding(horizontal = 14.dp, vertical = 9.dp)
                ) {
                    Icon(stateIcon(st), contentDescription = null, tint = Color.White, modifier = Modifier.size(15.dp))
                    Text(st.label(state.locale), color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        // Activity Sub-Mode Pills
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            state.stateActivities.forEach { act ->
                val active = act.id == state.activityId
                val hzLabel = when {
                    act.isFullRelaxation -> "${state.rahmanWaveHz.toInt()}Hz"
                    act.isRecitation -> "14:26"
                    else -> "${act.modHz.toInt()}Hz"
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(if (active) state.mentalState.colorA.copy(alpha = 0.30f) else Color.White.copy(alpha = 0.05f))
                        .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.10f), CircleShape)
                        .clickable { vm.selectActivity(act) }
                        .padding(horizontal = 12.dp, vertical = 7.dp)
                ) {
                    Text(act.name(state.locale), color = if (active) Color.White else Color.White.copy(alpha = 0.72f), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text(
                        hzLabel,
                        color = if (active) state.mentalState.colorB else Color.White.copy(alpha = 0.55f),
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }

        // Hero Glass Player Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(Color.White.copy(alpha = 0.055f))
                .border(1.dp, Color.White.copy(alpha = 0.13f), RoundedCornerShape(28.dp))
                .padding(18.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            LivingOrbCanvas(
                state = state,
                onTogglePlay = { vm.togglePlay() },
                onModeChange = { vm.setVisualizerMode(it) }
            )

            // Active Track / Surah Title
            Text(
                text = state.trackTitle,
                color = Color.White,
                fontSize = if (state.mentalState == MentalState.RAHMAN) 30.sp else 23.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )

            if (state.mentalState == MentalState.RAHMAN) {
                SurahRahmanPlayerSection(state = state, vm = vm)
            } else {
                Text(
                    "${state.soundscape.label(state.locale)} · ${state.activity.bpm.toInt()} BPM",
                    color = Color.White.copy(alpha = 0.65f),
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace
                )
            }

            // Luminous Countdown Clock
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                val clockSecs = if (!state.pomodoroEnabled && state.durationMin == 0) state.elapsedInfiniteSec else state.remainingSec
                Text(
                    text = formatMmSs(clockSecs),
                    color = Color.White,
                    fontSize = 38.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
                Box(
                    modifier = Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.08f))
                        .clickable { vm.resetTimer() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Rounded.Refresh, contentDescription = "Reset", tint = Color.White.copy(alpha = 0.75f), modifier = Modifier.size(16.dp))
                }
            }

            // Quick Duration Pills
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(15, 25, 30, 45, 60, 0).forEach { m ->
                    val active = !state.pomodoroEnabled && state.durationMin == m
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(if (active) Color.White else Color.White.copy(alpha = 0.07f))
                            .clickable { vm.selectDuration(m) }
                            .padding(horizontal = 10.dp, vertical = 5.dp)
                    ) {
                        Text(
                            if (m == 0) "∞" else "${m}m",
                            color = if (active) Color.Black else Color.White.copy(alpha = 0.72f),
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }

            HorizontalDivider(color = Color.White.copy(alpha = 0.12f))

            // Transport Buttons
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(Brush.horizontalGradient(listOf(state.mentalState.colorA, state.mentalState.colorB)))
                        .clickable { vm.togglePlay() }
                        .padding(horizontal = 18.dp, vertical = 11.dp)
                ) {
                    Icon(if (state.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(18.dp))
                    Text(
                        text = if (state.isPlaying) {
                            when (state.locale) { AppLocale.AR -> "إيقاف"; AppLocale.UR -> "توقف"; AppLocale.EN -> "Pause" }
                        } else {
                            when (state.locale) { AppLocale.AR -> "ابدأ"; AppLocale.UR -> "شروع کریں"; AppLocale.EN -> "Start Session" }
                        },
                        color = Color.White,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                if (state.mentalState == MentalState.RAHMAN) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(state.mentalState.colorA.copy(alpha = 0.28f))
                            .border(1.dp, state.mentalState.colorB.copy(alpha = 0.55f), CircleShape)
                            .clickable { vm.enterSurahFullRelaxation() }
                            .padding(horizontal = 12.dp, vertical = 11.dp)
                    ) {
                        Icon(Icons.Rounded.Air, null, tint = state.mentalState.colorB, modifier = Modifier.size(15.dp))
                        Text(
                            when (state.locale) { AppLocale.AR -> "استرخاء كامل"; AppLocale.UR -> "مکمل سکون"; AppLocale.EN -> "Sanctuary" },
                            color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.08f))
                            .clickable { vm.toggleRecitationLoop() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Rounded.Repeat, "Loop", tint = if (state.recitationLoop) state.mentalState.colorB else Color.White.copy(alpha = 0.6f), modifier = Modifier.size(18.dp))
                    }
                } else {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.07f))
                            .border(1.dp, Color.White.copy(alpha = 0.14f), CircleShape)
                            .clickable { vm.newVariation() }
                            .padding(horizontal = 14.dp, vertical = 11.dp)
                    ) {
                        Icon(Icons.Rounded.Shuffle, null, tint = state.mentalState.colorB, modifier = Modifier.size(15.dp))
                        Text(
                            when (state.locale) { AppLocale.AR -> "مقطع جديد"; AppLocale.UR -> "نیا انداز"; AppLocale.EN -> "New Track" },
                            color = Color.White.copy(alpha = 0.88f), fontSize = 12.sp, fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }

            // Master Volume Slider
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(
                    imageVector = if (state.muted || state.volume == 0f) Icons.AutoMirrored.Rounded.VolumeOff else Icons.AutoMirrored.Rounded.VolumeUp,
                    contentDescription = "Mute",
                    tint = if (state.muted) state.mentalState.colorB else Color.White.copy(alpha = 0.75f),
                    modifier = Modifier
                        .size(20.dp)
                        .clickable { vm.toggleMute() }
                )
                Slider(
                    value = if (state.muted) 0f else state.volume,
                    onValueChange = { vm.setVolume(it) },
                    modifier = Modifier.weight(1f),
                    colors = SliderDefaults.colors(
                        thumbColor = Color.White,
                        activeTrackColor = state.mentalState.colorB,
                        inactiveTrackColor = Color.White.copy(alpha = 0.18f)
                    )
                )
                Text(
                    "${if (state.muted) 0 else (state.volume * 100).roundToInt()}%",
                    color = Color.White.copy(alpha = 0.7f),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
            }

            // Research Citation Footer
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(
                    state.activity.citation,
                    color = Color.White.copy(alpha = 0.55f),
                    fontSize = 10.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = when (state.locale) { AppLocale.AR -> "الأبحاث ←"; AppLocale.UR -> "تحقیق ←"; AppLocale.EN -> "7 Studies →" },
                    color = state.mentalState.colorB,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.clickable { onOpenStudies() }
                )
            }
        }
    }
}

@Composable
private fun SurahRahmanPlayerSection(state: SajaaUiState, vm: SajaaViewModel) {
    Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
            "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
            color = state.mentalState.colorB,
            fontSize = 18.sp,
            textAlign = TextAlign.Center
        )

        if (state.activity.isFullRelaxation) {
            val cues = Catalog.sanctuaryCues(state.locale)
            Text(
                text = cues[state.sanctuaryCueIndex % cues.size],
                color = Color.White.copy(alpha = 0.88f),
                fontSize = 11.5.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.07f))
                    .border(1.dp, state.mentalState.colorB.copy(alpha = 0.35f), CircleShape)
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            )

            // 2 / 4 / 6 / 8 Hz Relaxation Waves + Dimmed Surah Mix Card
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White.copy(alpha = 0.05f))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(16.dp))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        when (state.locale) {
                            AppLocale.AR -> "موجات الاسترخاء + تلاوة خافتة"
                            AppLocale.UR -> "سکون کی لہریں + مدھم سورۃ الرحمٰن"
                            AppLocale.EN -> "Relaxation Waves + Dimmed Surah"
                        },
                        color = Color.White,
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        "${String.format(Locale.US, "%.1f", state.rahmanWaveHz)} Hz",
                        color = state.mentalState.colorB,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold
                    )
                }

                val bands = listOf(
                    Triple(2.0, "2 Hz", when (state.locale) { AppLocale.AR -> "دلتا"; AppLocale.UR -> "ڈیلٹا"; AppLocale.EN -> "Delta" }),
                    Triple(4.0, "4 Hz", when (state.locale) { AppLocale.AR -> "ثيتا عميق"; AppLocale.UR -> "گہرا تھیٹا"; AppLocale.EN -> "Deep Theta" }),
                    Triple(6.0, "6 Hz", when (state.locale) { AppLocale.AR -> "تأمل"; AppLocale.UR -> "مراقبہ"; AppLocale.EN -> "Meditate" }),
                    Triple(8.0, "8 Hz", when (state.locale) { AppLocale.AR -> "ألفا هادئ"; AppLocale.UR -> "الفا سکون"; AppLocale.EN -> "Calm Alpha" })
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    bands.forEach { (hz, lbl, tag) ->
                        val active = state.rahmanWaveHz == hz
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) state.mentalState.colorA.copy(alpha = 0.35f) else Color.White.copy(alpha = 0.05f))
                                .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.7f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
                                .clickable { vm.setRahmanWaveHz(hz) }
                                .padding(vertical = 7.dp)
                        ) {
                            Text(lbl, color = Color.White, fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                            Text(tag, color = Color.White.copy(alpha = 0.75f), fontSize = 9.5.sp)
                        }
                    }
                }

                // Dimmed Surah Level
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        when (state.locale) { AppLocale.AR -> "صوت سورة الرحمن (خافت)"; AppLocale.UR -> "سورۃ الرحمٰن (مدھم)"; AppLocale.EN -> "Surah Ar-Rahman (Dimmed)" },
                        color = Color.White.copy(alpha = 0.82f), fontSize = 11.sp
                    )
                    Text("${(state.recitationLevel * 100).roundToInt()}%", color = state.mentalState.colorB, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                }
                Slider(
                    value = state.recitationLevel,
                    onValueChange = { vm.setRecitationLevel(it) },
                    valueRange = 0.1f..1f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorB)
                )

                // Relaxation Wave Level
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        when (state.locale) { AppLocale.AR -> "موجات الاسترخاء"; AppLocale.UR -> "سکون کی لہریں"; AppLocale.EN -> "Relaxation Waves" },
                        color = Color.White.copy(alpha = 0.82f), fontSize = 11.sp
                    )
                    Text("${(state.relaxWaveLevel * 100).roundToInt()}%", color = state.mentalState.colorB, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                }
                Slider(
                    value = state.relaxWaveLevel,
                    onValueChange = { vm.setRelaxWaveLevel(it) },
                    valueRange = 0f..1f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorA)
                )
            }
        }

        // Surah Recitation Seek Bar
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Slider(
                    value = state.recitationCurrentSec.toFloat().coerceIn(0f, max(1f, state.recitationDurationSec.toFloat())),
                    onValueChange = { vm.seekRecitation(it.toDouble()) },
                    valueRange = 0f..max(1f, state.recitationDurationSec.toFloat()),
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorB)
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(formatMmSs(state.recitationCurrentSec), color = Color.White.copy(alpha = 0.55f), fontSize = 10.sp, fontFamily = FontFamily.Monospace)
                    Text(formatMmSs(state.recitationDurationSec), color = Color.White.copy(alpha = 0.55f), fontSize = 10.sp, fontFamily = FontFamily.Monospace)
                }
            }
        }
    }
}

@Composable
private fun LandscapesScreen(state: SajaaUiState, vm: SajaaViewModel) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 104.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(
                        when (state.locale) { AppLocale.AR -> "أصوات الطبيعة"; AppLocale.UR -> "قدرتی مناظر"; AppLocale.EN -> "Landscape Sounds" },
                        color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold
                    )
                    Text("Gould van Praag et al., Scientific Reports (2017)", color = Color.White.copy(alpha = 0.55f), fontSize = 11.sp)
                }
                val activeCnt = state.ambientLevels.values.count { it > 0.01f }
                if (activeCnt > 0) {
                    Text(
                        "Clear ($activeCnt)",
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.1f))
                            .clickable { vm.clearLandscapes() }
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Catalog.scenes.forEach { scene ->
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.08f))
                            .border(1.dp, Color.White.copy(alpha = 0.15f), CircleShape)
                            .clickable { vm.applyScene(scene) }
                            .padding(horizontal = 13.dp, vertical = 8.dp)
                    ) {
                        Text(scene.name(state.locale), color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        items(AmbientLayerId.entries) { layer ->
            val lvl = state.ambientLevels[layer] ?: 0f
            val isOn = lvl > 0.01f
            val st = state.landscapeStatuses[layer] ?: LandscapeLoadStatus.IDLE
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(if (isOn) state.mentalState.colorA.copy(alpha = 0.20f) else Color.White.copy(alpha = 0.05f))
                    .border(1.dp, if (isOn) state.mentalState.colorB.copy(alpha = 0.55f) else Color.White.copy(alpha = 0.10f), RoundedCornerShape(18.dp))
                    .padding(14.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.clickable { vm.setAmbientLevel(layer, if (isOn) 0f else 0.48f) }
                    ) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (isOn) state.mentalState.colorA else Color.White.copy(alpha = 0.09f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Rounded.Forest, null, tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                        Column {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(layer.label(state.locale), color = Color.White, fontSize = 13.5.sp, fontWeight = FontWeight.SemiBold)
                                if (isOn && st != LandscapeLoadStatus.IDLE) {
                                    Text(
                                        when (st) {
                                            LandscapeLoadStatus.LOADING -> "Loading"
                                            LandscapeLoadStatus.STOCK_HD -> "Stock HD"
                                            LandscapeLoadStatus.SYNTH -> "Synth"
                                            else -> ""
                                        },
                                        color = state.mentalState.colorB,
                                        fontSize = 9.5.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                            }
                            Text(
                                if (layer == AmbientLayerId.BROWN_NOISE) "Offline DSP Synthesis" else "Stock HD Field Recording",
                                color = Color.White.copy(alpha = 0.55f),
                                fontSize = 10.5.sp
                            )
                        }
                    }
                    Text("${(lvl * 100).roundToInt()}%", color = if (isOn) state.mentalState.colorB else Color.White.copy(alpha = 0.5f), fontSize = 12.sp, fontFamily = FontFamily.Monospace)
                }
                Slider(
                    value = lvl,
                    onValueChange = { vm.setAmbientLevel(layer, it) },
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorB)
                )
            }
        }
    }
}

@Composable
private fun NeuralLabScreen(state: SajaaUiState, vm: SajaaViewModel) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp)
            .padding(bottom = 104.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Column {
                Text(when (state.locale) { AppLocale.AR -> "المختبر العصبي"; AppLocale.UR -> "نیورل لیب"; AppLocale.EN -> "Neural Lab" }, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Woods 2024 · Bernardi · Ngo · Nigg · MIT", color = Color.White.copy(alpha = 0.55f), fontSize = 11.sp)
            }
            Text(
                if (state.effectiveModHz <= 0.05) "OFF" else "${String.format(Locale.US, "%.1f", state.effectiveModHz)} Hz",
                color = state.mentalState.colorB,
                fontSize = 12.sp,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Bold
            )
        }

        // 3-Band Crossover Card
        GlassCard {
            Text("3-Band Acoustic Crossover (Woods 2024)", color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                CrossoverTile("< 200 Hz", "Sub Bass", if (!state.bandLimitedAM && state.effectiveModHz > 0.05) "AM" else "Dry", !state.bandLimitedAM && state.effectiveModHz > 0.05, state, Modifier.weight(1f))
                CrossoverTile("200–1kHz", "Entrain", if (state.effectiveModHz > 0.05) "${state.neuralLevel.depthPct}% AM" else "Bypass", state.effectiveModHz > 0.05, state, Modifier.weight(1f))
                CrossoverTile("> 1 kHz", "Air/Keys", if (state.salienceReduction) "2.4k Dip" else "Open", !state.bandLimitedAM && state.effectiveModHz > 0.05, state, Modifier.weight(1f))
            }
        }

        // Soundscape Selector
        GlassCard {
            Text(when (state.locale) { AppLocale.AR -> "النمط الصوتي"; AppLocale.UR -> "موسیقی کا انداز"; AppLocale.EN -> "Soundscape Style" }, color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SoundscapeId.entries.forEach { sc ->
                    val active = state.soundscape == sc
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) state.mentalState.colorA.copy(alpha = 0.32f) else Color.White.copy(alpha = 0.05f))
                            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.10f), RoundedCornerShape(12.dp))
                            .clickable { vm.setSoundscape(sc) }
                            .padding(horizontal = 12.dp, vertical = 9.dp)
                    ) {
                        Text(sc.label(state.locale), color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        // Neural Depth + Rate A/B
        GlassCard {
            Text(when (state.locale) { AppLocale.AR -> "شدة التأثير العصبي"; AppLocale.UR -> "نیورل شدت"; AppLocale.EN -> "Neural Effect Level" }, color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                NeuralLevel.entries.forEach { lvl ->
                    val active = state.neuralLevel == lvl
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) state.mentalState.colorA.copy(alpha = 0.34f) else Color.White.copy(alpha = 0.05f))
                            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
                            .clickable { vm.setNeuralLevel(lvl) }
                            .padding(vertical = 10.dp)
                    ) {
                        Text(lvl.label(state.locale), color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            Text("Exp. 4 Rate A/B + 40 Hz MIT GENUS", color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                ModRateOverride.entries.forEach { opt ->
                    val active = state.modRateOverride == opt
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) state.mentalState.colorA.copy(alpha = 0.34f) else Color.White.copy(alpha = 0.05f))
                            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(10.dp))
                            .clickable { vm.setModRateOverride(opt) }
                            .padding(vertical = 8.dp)
                    ) {
                        Text(opt.label(state.locale), color = Color.White, fontSize = 10.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Stochastic Resonance + Warmth
        GlassCard {
            Text("Stochastic Resonance (Nigg et al., JAACAP 2024)", color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StochasticNoiseType.entries.forEach { kind ->
                    val active = state.stochasticNoiseType == kind
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) state.mentalState.colorA.copy(alpha = 0.34f) else Color.White.copy(alpha = 0.05f))
                            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(10.dp))
                            .clickable { vm.setStochasticNoiseType(kind) }
                            .padding(vertical = 8.dp)
                    ) {
                        Text(kind.label(state.locale), color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            if (state.stochasticNoiseType != StochasticNoiseType.OFF) {
                Slider(
                    value = state.stochasticNoiseLevel,
                    onValueChange = { vm.setStochasticNoiseLevel(it) },
                    valueRange = 0.05f..1f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorB)
                )
            }
            Spacer(Modifier.height(6.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Tone Warmth Filter", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                Text("${state.warmth.toInt()}%", color = state.mentalState.colorB, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
            }
            Slider(
                value = state.warmth,
                onValueChange = { vm.setWarmth(it) },
                valueRange = 0f..100f,
                colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = state.mentalState.colorB)
            )
        }

        // 6 Protocol Switches
        GlassCard {
            DspSwitchRow("200 Hz–1 kHz Band Limit", "Woods et al. (2024)", state.bandLimitedAM, state) { vm.setBandLimitedAM(it) }
            DspSwitchRow("Salience Reduction EQ (2.4 kHz)", "US Patent 10,653,857", state.salienceReduction, state) { vm.setSalienceReduction(it) }
            DspSwitchRow("0.1 Hz HRV Swell (10s)", "Bernardi et al., Circulation (2009)", state.hrvSwellEnabled, state) { vm.setHrvSwell(it) }
            DspSwitchRow("0.85 Hz Pink Pulses (50 ms)", "Ngo et al., Neuron (2013)", state.slowWavePulsesEnabled, state) { vm.setSlowWavePulses(it) }
            DspSwitchRow("3D Spatial Drift", "Prevents ear fatigue", state.spatialEnabled, state) { vm.setSpatial(it) }
            DspSwitchRow("Binaural Headphone Layer", "Stereo L/R Δf carrier", state.binauralEnabled, state) { vm.setBinaural(it) }
        }
    }
}

@Composable
private fun TimerGuardScreen(state: SajaaUiState, vm: SajaaViewModel, onOpenStudies: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp)
            .padding(bottom = 104.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Column {
                Text(when (state.locale) { AppLocale.AR -> "المؤقت واستراحات الاسترخاء"; AppLocale.UR -> "ٹائمر اور سکون وقفے"; AppLocale.EN -> "Relax Guard & Timer" }, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Native Android foreground service & break alerts", color = Color.White.copy(alpha = 0.55f), fontSize = 11.sp)
            }
            Text("${state.todayMinutes}m", color = state.mentalState.colorB, fontSize = 12.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
        }

        GlassCard {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(
                        when (state.guardPhase) {
                            GuardPhase.IDLE -> "Relax Guard Standby"
                            GuardPhase.WORKING -> "Next Relax Break In"
                            GuardPhase.RELAXING -> "Relax Break Active"
                        },
                        color = state.mentalState.colorB,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(formatMmSs(state.guardRemainingSec.toDouble()), color = Color.White, fontSize = 32.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(state.mentalState.colorA, state.mentalState.colorB)))
                            .clickable { vm.toggleGuardPause() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(if (state.guardRunning) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null, tint = Color.White)
                    }
                    if (state.guardPhase != GuardPhase.IDLE) {
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.1f))
                                .clickable { vm.snoozeGuard(5) }
                                .padding(horizontal = 10.dp, vertical = 8.dp)
                        ) {
                            Text("+5m", color = Color.White, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                        }
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.08f))
                                .clickable { vm.stopGuard() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Rounded.Stop, null, tint = Color.White.copy(alpha = 0.8f), modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            Text("Relax Right Now (1-Tap)", color = Color.White.copy(alpha = 0.7f), fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickBreakChip("5m HRV", "0.1 Hz", state, Modifier.weight(1f)) { vm.triggerQuickRelaxBreak(5, "hrv-resonance") }
                QuickBreakChip("10m Calm", "8 Hz", state, Modifier.weight(1f)) { vm.triggerQuickRelaxBreak(10, "decompress") }
            }
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickBreakChip("15m Meditate", "6 Hz", state, Modifier.weight(1f)) { vm.triggerQuickRelaxBreak(15, "meditate") }
                QuickBreakChip(
                    when (state.locale) { AppLocale.AR -> "الرحمن + 4 Hz"; AppLocale.UR -> "سورۃ الرحمٰن + 4 Hz"; AppLocale.EN -> "Surah + 4 Hz" },
                    "4 Hz θ",
                    state,
                    Modifier.weight(1f)
                ) { vm.triggerQuickRelaxBreak(15, "rahman-full-relax") }
            }

            Spacer(Modifier.height(12.dp))
            Text("Automatic Work → Relax", color = Color.White.copy(alpha = 0.7f), fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(RelaxGuardPreset.GENTLE_25, RelaxGuardPreset.DEEP_45).forEach { p ->
                    GuardPresetTile(p, state, Modifier.weight(1f)) { vm.startGuard(p) }
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(RelaxGuardPreset.FLOW_60, RelaxGuardPreset.MICRO_20).forEach { p ->
                    GuardPresetTile(p, state, Modifier.weight(1f)) { vm.startGuard(p) }
                }
            }
            Spacer(Modifier.height(8.dp))
            DspSwitchRow("Android Break Notifications", "Alert when time to relax", state.guardNotifyEnabled, state) { vm.setGuardNotifyEnabled(it) }
        }

        GlassCard {
            DspSwitchRow("Pomodoro Auto-Cycle", "${state.pomodoroFocusMin}m Focus / ${state.pomodoroBreakMin}m Break", state.pomodoroEnabled, state) { vm.togglePomodoro(it) }
            DspSwitchRow("15s Smooth Fade-Out", "Tapers volume gently at timer end", state.fadeOutEnabled, state) { vm.setFadeOutEnabled(it) }
        }

        GlassCard(modifier = Modifier.clickable { onOpenStudies() }) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("Peer-Reviewed Research Library (7 Studies)", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Text("Woods 2024 · Bernardi · Ngo · Nigg · MIT · Surah Ar-Rahman", color = Color.White.copy(alpha = 0.55f), fontSize = 10.5.sp)
                }
                Text("→", color = state.mentalState.colorB, fontSize = 16.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun ZenSanctuaryScreen(state: SajaaUiState, vm: SajaaViewModel, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        LivingOrbCanvas(state = state, onTogglePlay = { vm.togglePlay() }, onModeChange = { vm.setVisualizerMode(it) })
        Spacer(Modifier.height(16.dp))
        Text(state.trackTitle, color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold)
        if (state.mentalState == MentalState.RAHMAN) {
            Spacer(Modifier.height(8.dp))
            Text("فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ", color = state.mentalState.colorB, fontSize = 19.sp)
            Spacer(Modifier.height(10.dp))
            val cues = Catalog.sanctuaryCues(state.locale)
            Text(cues[state.sanctuaryCueIndex % cues.size], color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp, textAlign = TextAlign.Center)
        }
        Spacer(Modifier.height(22.dp))
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .clip(CircleShape)
                .background(Brush.horizontalGradient(listOf(state.mentalState.colorA, state.mentalState.colorB)))
                .clickable { vm.togglePlay() }
                .padding(horizontal = 26.dp, vertical = 12.dp)
        ) {
            Icon(if (state.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null, tint = Color.White)
            Text(if (state.isPlaying) "Pause" else "Play", color = Color.White, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun FloatingBottomNav(selected: NavTab, state: SajaaUiState, onSelect: (NavTab) -> Unit, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(CircleShape)
            .background(Color(0xDC0A0E20))
            .border(1.dp, Color.White.copy(alpha = 0.15f), CircleShape)
            .padding(6.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        NavTab.entries.forEach { tab ->
            val active = selected == tab
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .weight(1f)
                    .clip(CircleShape)
                    .background(
                        if (active) Brush.horizontalGradient(listOf(state.mentalState.colorA, state.mentalState.colorB))
                        else Brush.horizontalGradient(listOf(Color.Transparent, Color.Transparent))
                    )
                    .clickable { onSelect(tab) }
                    .padding(vertical = 8.dp)
            ) {
                Icon(tab.icon, contentDescription = tab.label(state.locale), tint = if (active) Color.White else Color.White.copy(alpha = 0.58f), modifier = Modifier.size(18.dp))
                Text(tab.label(state.locale), color = if (active) Color.White else Color.White.copy(alpha = 0.58f), fontSize = 10.sp, maxLines = 1)
            }
        }
    }
}

@Composable
private fun GlassCard(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(Color.White.copy(alpha = 0.055f))
            .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(20.dp))
            .padding(14.dp)
    ) { content() }
}

@Composable
private fun CrossoverTile(range: String, title: String, detail: String, active: Boolean, state: SajaaUiState, modifier: Modifier = Modifier) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(if (active) state.mentalState.colorA.copy(alpha = 0.28f) else Color.White.copy(alpha = 0.04f))
            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.6f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
            .padding(vertical = 9.dp, horizontal = 4.dp)
    ) {
        Text(range, color = if (active) state.mentalState.colorB else Color.White.copy(alpha = 0.5f), fontSize = 9.5.sp, fontFamily = FontFamily.Monospace)
        Text(title, color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.Bold)
        Text(detail, color = Color.White.copy(alpha = 0.65f), fontSize = 9.5.sp)
    }
}

@Composable
private fun DspSwitchRow(title: String, subtitle: String, checked: Boolean, state: SajaaUiState, onChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Text(subtitle, color = Color.White.copy(alpha = 0.55f), fontSize = 10.5.sp)
        }
        Switch(
            checked = checked,
            onCheckedChange = onChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color.White,
                checkedTrackColor = state.mentalState.colorA,
                uncheckedThumbColor = Color.White,
                uncheckedTrackColor = Color.White.copy(alpha = 0.18f)
            )
        )
    }
}

@Composable
private fun QuickBreakChip(label: String, tag: String, state: SajaaUiState, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(horizontal = 10.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
        Text(tag, color = state.mentalState.colorB, fontSize = 9.5.sp, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun GuardPresetTile(preset: RelaxGuardPreset, state: SajaaUiState, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val active = state.guardPhase != GuardPhase.IDLE && state.guardPreset == preset
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(if (active) state.mentalState.colorA.copy(alpha = 0.32f) else Color.White.copy(alpha = 0.05f))
            .border(1.dp, if (active) state.mentalState.colorB.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(vertical = 10.dp)
    ) {
        Text(preset.label(state.locale), color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun StudiesDialog(state: SajaaUiState, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = Color(0xFF0D1226),
        title = { Text("Sa'jaa (سَجَى) · 7 Peer-Reviewed Studies", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold) },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Catalog.studies.forEach { st ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White.copy(alpha = 0.05f))
                            .padding(10.dp)
                    ) {
                        Text(st.title, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Text(st.meta, color = state.mentalState.colorB, fontSize = 10.sp, fontFamily = FontFamily.Monospace)
                        Spacer(Modifier.height(3.dp))
                        Text(st.summary, color = Color.White.copy(alpha = 0.78f), fontSize = 11.sp)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text("Done", color = state.mentalState.colorB)
            }
        }
    )
}
