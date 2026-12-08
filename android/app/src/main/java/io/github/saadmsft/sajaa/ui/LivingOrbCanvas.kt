package io.github.saadmsft.sajaa.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.github.saadmsft.sajaa.model.AppLocale
import io.github.saadmsft.sajaa.model.MentalState
import io.github.saadmsft.sajaa.model.VisualizerMode
import io.github.saadmsft.sajaa.state.SajaaUiState
import java.util.Locale
import kotlin.math.PI
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.round
import kotlin.math.sin

@Composable
fun LivingOrbCanvas(
    state: SajaaUiState,
    onTogglePlay: () -> Unit,
    onModeChange: (VisualizerMode) -> Unit,
    modifier: Modifier = Modifier
) {
    var timeSec by remember { mutableDoubleStateOf(0.0) }
    LaunchedEffect(Unit) {
        val start = System.nanoTime()
        while (true) {
            withFrameNanos { frameNanos ->
                timeSec = (frameNanos - start) / 1_000_000_000.0
            }
        }
    }

    val liveWord = if (state.isPlaying) {
        when (state.locale) { AppLocale.AR -> "مباشر"; AppLocale.UR -> "جاری"; AppLocale.EN -> "LIVE" }
    } else {
        when (state.locale) { AppLocale.AR -> "جاهز"; AppLocale.UR -> "تیار"; AppLocale.EN -> "READY" }
    }
    val telemetry = when {
        state.mentalState == MentalState.RAHMAN && state.effectiveModHz > 0.05 ->
            "$liveWord · ${String.format(Locale.US, "%.1f", state.effectiveModHz)} Hz Relax"
        state.mentalState == MentalState.RAHMAN -> "$liveWord · Surah 55"
        state.effectiveModHz <= 0.05 -> "$liveWord · 0 Hz Control"
        else -> "$liveWord · ${String.format(Locale.US, "%.1f", state.effectiveModHz)} Hz AM"
    }

    Column(modifier = modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        // Telemetry & Mode Selector Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.07f))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), CircleShape)
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(if (state.isPlaying) state.mentalState.colorB else Color.White.copy(alpha = 0.4f))
                )
                Spacer(Modifier.width(6.dp))
                Text(
                    text = telemetry,
                    color = Color.White.copy(alpha = 0.85f),
                    fontSize = 10.sp,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1
                )
            }

            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.07f))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), CircleShape)
                    .padding(2.dp),
                horizontalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                VisualizerMode.entries.forEach { mode ->
                    val active = state.visualizerMode == mode
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(if (active) Color.White else Color.Transparent)
                            .clickable { onModeChange(mode) }
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = mode.label(state.locale),
                            color = if (active) Color.Black else Color.White.copy(alpha = 0.68f),
                            fontSize = 10.sp,
                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(10.dp))

        // Main Audio-Reactive Canvas + Center Play/Pause Button
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(248.dp),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val cx = size.width / 2f
                val cy = size.height / 2f
                val baseR = min(size.width, size.height) * 0.285f
                val t = timeSec
                val playing = state.isPlaying
                val rms = state.liveRms.toDouble()
                val bass = state.liveBass.toDouble()
                val colA = state.mentalState.colorA
                val colB = state.mentalState.colorB
                val colC = state.mentalState.colorC
                val modPulse = if (playing && state.effectiveModHz > 0.05) {
                    (cos(t * min(10.0, state.effectiveModHz * 0.5) * PI) * 0.5 + 0.5) * state.neuralLevel.amDepth
                } else 0.0

                when (state.visualizerMode) {
                    VisualizerMode.ORB -> {
                        val haloR = baseR * (2.05f + bass.toFloat() * 0.35f + modPulse.toFloat() * 0.14f)
                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(
                                    colB.copy(alpha = if (playing) 0.34f else 0.18f),
                                    colA.copy(alpha = if (playing) 0.22f else 0.10f),
                                    colC.copy(alpha = 0.06f),
                                    Color.Transparent
                                ),
                                center = Offset(cx, cy),
                                radius = haloR
                            ),
                            radius = haloR,
                            center = Offset(cx, cy)
                        )

                        for (layer in 0 until 3) {
                            val path = Path()
                            val pts = 72
                            val layerR = baseR * (1.06f + layer * 0.10f + bass.toFloat() * 0.22f)
                            for (i in 0..pts) {
                                val ang = (i.toDouble() / pts) * PI * 2.0
                                val wobble = sin(ang * (3 + layer) + t * (1.2 + layer * 0.35)) *
                                    (if (playing) 7.5 + rms * 28.0 else 4.0) +
                                    cos(ang * (5 - layer) - t * 0.85) *
                                    (if (playing) 4.0 + modPulse * 9.0 else 2.2)
                                val r = layerR + wobble.toFloat()
                                val x = cx + (cos(ang) * r).toFloat()
                                val y = cy + (sin(ang) * r).toFloat()
                                if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                            }
                            path.close()
                            drawPath(
                                path = path,
                                brush = Brush.linearGradient(
                                    colors = listOf(
                                        colA.copy(alpha = 0.24f - layer * 0.05f),
                                        colB.copy(alpha = 0.18f - layer * 0.04f)
                                    )
                                )
                            )
                            drawPath(
                                path = path,
                                color = (if (layer == 0) colB else colA).copy(
                                    alpha = if (playing) 0.72f - layer * 0.18f else 0.32f
                                ),
                                style = Stroke(width = if (layer == 0) 3f else 1.8f)
                            )
                        }

                        // Stardust motes
                        for (i in 0 until 20) {
                            val speed = (if (i % 2 == 0) 1.0 else -1.0) * (0.14 + ((i * 19) % 10) * 0.02)
                            val ang = (i / 20.0) * PI * 2.0 + t * speed * (if (playing) 1.4 else 0.5)
                            val dist = baseR * (1.15f + ((i * 37) % 100) / 160f) + (sin(t * 1.4 + i) * 7.0).toFloat()
                            drawCircle(
                                color = colB.copy(alpha = if (playing) 0.65f else 0.32f),
                                radius = 2.5f + (i % 3),
                                center = Offset(cx + (cos(ang) * dist).toFloat(), cy + (sin(ang) * dist).toFloat())
                            )
                        }

                        // Progress arc
                        val arcR = baseR * 0.88f
                        drawCircle(
                            color = Color.White.copy(alpha = 0.14f),
                            radius = arcR,
                            center = Offset(cx, cy),
                            style = Stroke(width = 4.5f)
                        )
                        if (state.progressPct > 0.3f) {
                            drawArc(
                                brush = Brush.linearGradient(listOf(colA, colB)),
                                startAngle = -90f,
                                sweepAngle = (state.progressPct / 100f) * 360f,
                                useCenter = false,
                                topLeft = Offset(cx - arcR, cy - arcR),
                                size = Size(arcR * 2f, arcR * 2f),
                                style = Stroke(width = 5.5f, cap = StrokeCap.Round)
                            )
                        }
                    }

                    VisualizerMode.SPECTRUM -> {
                        val rays = 60
                        val innerR = baseR * 0.86f
                        for (i in 0 until rays) {
                            val ang = (i.toDouble() / rays) * PI * 2.0 - PI / 2.0
                            val wave = sin(i * 0.45 + t * (if (playing) 3.5 else 1.0)) * 0.5 + 0.5
                            val mag = if (playing) min(1.0, 0.2 + rms * 1.8 + wave * (0.25 + bass * 0.65)) else (0.12 + wave * 0.14)
                            val len = 10f + (mag * baseR * 0.85).toFloat()
                            drawLine(
                                color = (if (i % 2 == 0) colB else colA).copy(alpha = (0.45 + mag * 0.55).toFloat()),
                                start = Offset(cx + (cos(ang) * innerR).toFloat(), cy + (sin(ang) * innerR).toFloat()),
                                end = Offset(cx + (cos(ang) * (innerR + len)).toFloat(), cy + (sin(ang) * (innerR + len)).toFloat()),
                                strokeWidth = 4.5f,
                                cap = StrokeCap.Round
                            )
                        }
                        if (state.effectiveModHz > 0.05) {
                            val lobes = max(4.0, min(16.0, round(state.effectiveModHz)))
                            val ring = Path()
                            val ringR = baseR * 1.48f
                            for (i in 0..140) {
                                val ang = (i / 140.0) * PI * 2.0
                                val th = ang * lobes - t * (if (playing) 2.8 else 0.7)
                                val sc = (cos(th) + 0.16 * cos(2.0 * th)) / 1.16
                                val r = ringR + (sc * (8.0 + state.neuralLevel.amDepth * 16.0)).toFloat()
                                val x = cx + (cos(ang) * r).toFloat()
                                val y = cy + (sin(ang) * r).toFloat()
                                if (i == 0) ring.moveTo(x, y) else ring.lineTo(x, y)
                            }
                            ring.close()
                            drawPath(ring, color = colB.copy(alpha = 0.75f), style = Stroke(width = 3f))
                        }
                    }

                    VisualizerMode.BREATH -> {
                        val bp = state.activity.breathPattern
                        val cycle = max(1.0, bp.inhaleSec + bp.holdSec + bp.exhaleSec + bp.restSec)
                        val pos = t % cycle
                        val prog = when {
                            pos < bp.inhaleSec -> pos / max(0.1, bp.inhaleSec)
                            pos < bp.inhaleSec + bp.holdSec -> 1.0
                            pos < bp.inhaleSec + bp.holdSec + bp.exhaleSec ->
                                1.0 - (pos - bp.inhaleSec - bp.holdSec) / max(0.1, bp.exhaleSec)
                            else -> 0.0
                        }
                        val eased = (0.5 - 0.5 * cos(prog * PI)).toFloat()
                        val minR = baseR * 0.72f
                        val maxR = baseR * 1.48f
                        val r = minR + (maxR - minR) * eased

                        drawCircle(
                            color = Color.White.copy(alpha = 0.18f),
                            radius = maxR,
                            center = Offset(cx, cy),
                            style = Stroke(width = 2.5f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 12f)))
                        )
                        for (k in 0 until 3) {
                            val rk = r * (1f - k * 0.13f)
                            drawCircle(
                                color = (if (k == 0) colA else colB).copy(alpha = 0.14f + k * 0.05f),
                                radius = rk,
                                center = Offset(cx, cy)
                            )
                            drawCircle(
                                color = colB.copy(alpha = 0.78f - k * 0.22f),
                                radius = rk,
                                center = Offset(cx, cy),
                                style = Stroke(width = if (k == 0) 4f else 2f)
                            )
                        }
                    }

                    VisualizerMode.RIBBON -> {
                        for (layer in 0 until 3) {
                            val path = Path()
                            val segs = 100
                            for (i in 0..segs) {
                                val norm = i.toDouble() / segs
                                val x = 24f + (norm * (size.width - 48f)).toFloat()
                                val taper = sin(norm * PI).pow(1.3)
                                val amp = if (playing) (32.0 + rms * 95.0 - layer * 10.0) else (16.0 - layer * 4.0)
                                val y = cy + (sin(norm * PI * (3 + layer) + t * (1.5 + layer * 0.35)) * amp * taper).toFloat()
                                if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                            }
                            drawPath(
                                path = path,
                                brush = Brush.horizontalGradient(listOf(colA.copy(alpha = 0.1f), colA, colB, colC.copy(alpha = 0.1f))),
                                style = Stroke(width = if (layer == 0) 5f else 2.5f, cap = StrokeCap.Round)
                            )
                        }
                    }
                }
            }

            if (state.visualizerMode == VisualizerMode.ORB || state.visualizerMode == VisualizerMode.SPECTRUM) {
                Box(
                    modifier = Modifier
                        .size(74.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.linearGradient(listOf(state.mentalState.colorA, state.mentalState.colorB))
                        )
                        .border(1.5.dp, Color.White.copy(alpha = 0.30f), CircleShape)
                        .clickable { onTogglePlay() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (state.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = if (state.isPlaying) "Pause" else "Play",
                        tint = Color.White,
                        modifier = Modifier.size(34.dp)
                    )
                }
            } else if (state.visualizerMode == VisualizerMode.BREATH) {
                val bp = state.activity.breathPattern
                val cycle = max(1.0, bp.inhaleSec + bp.holdSec + bp.exhaleSec + bp.restSec)
                val pos = timeSec % cycle
                val (phaseLbl, rem) = when {
                    pos < bp.inhaleSec -> (when (state.locale) { AppLocale.AR -> "شهيق"; AppLocale.UR -> "سانس اندر"; AppLocale.EN -> "Inhale" }) to max(1, ceil(bp.inhaleSec - pos).toInt())
                    pos < bp.inhaleSec + bp.holdSec -> (when (state.locale) { AppLocale.AR -> "حبس"; AppLocale.UR -> "روکیں"; AppLocale.EN -> "Hold" }) to max(1, ceil(bp.inhaleSec + bp.holdSec - pos).toInt())
                    pos < bp.inhaleSec + bp.holdSec + bp.exhaleSec -> (when (state.locale) { AppLocale.AR -> "زفير"; AppLocale.UR -> "سانس باہر"; AppLocale.EN -> "Exhale" }) to max(1, ceil(bp.inhaleSec + bp.holdSec + bp.exhaleSec - pos).toInt())
                    else -> (when (state.locale) { AppLocale.AR -> "راحة"; AppLocale.UR -> "وقفہ"; AppLocale.EN -> "Rest" }) to max(1, ceil(cycle - pos).toInt())
                }
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable { onTogglePlay() }
                        .padding(14.dp)
                ) {
                    Text(phaseLbl, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Text("${rem}s", color = Color.White.copy(alpha = 0.8f), fontSize = 14.sp, fontFamily = FontFamily.Monospace)
                    Spacer(Modifier.height(6.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = if (state.isPlaying) 0.14f else 0.24f))
                            .border(1.dp, Color.White.copy(alpha = 0.25f), CircleShape)
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Icon(
                            imageVector = if (state.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                            contentDescription = if (state.isPlaying) "Pause" else "Play",
                            tint = Color.White,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            if (state.isPlaying) {
                                when (state.locale) { AppLocale.AR -> "إيقاف"; AppLocale.UR -> "توقف"; AppLocale.EN -> "Pause" }
                            } else {
                                when (state.locale) { AppLocale.AR -> "تشغيل"; AppLocale.UR -> "چلائیں"; AppLocale.EN -> "Play" }
                            },
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(bp.label(state.locale), color = Color.White.copy(alpha = 0.6f), fontSize = 10.sp)
                }
            } else {
                Box(
                    modifier = Modifier
                        .size(60.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.linearGradient(listOf(state.mentalState.colorA.copy(alpha = 0.85f), state.mentalState.colorB.copy(alpha = 0.85f)))
                        )
                        .border(1.dp, Color.White.copy(alpha = 0.28f), CircleShape)
                        .clickable { onTogglePlay() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (state.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = if (state.isPlaying) "Pause" else "Play",
                        tint = Color.White,
                        modifier = Modifier.size(28.dp)
                    )
                }
            }
        }
    }
}
