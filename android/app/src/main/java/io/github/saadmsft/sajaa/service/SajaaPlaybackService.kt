package io.github.saadmsft.sajaa.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import io.github.saadmsft.sajaa.MainActivity
import io.github.saadmsft.sajaa.R

class SajaaPlaybackService : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ensureChannels()
        when (intent?.action) {
            ACTION_STOP -> {
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_BREAK_ALERT -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Time to Relax — Sa'jaa"
                val body = intent.getStringExtra(EXTRA_BODY) ?: "Take a calm breathing break."
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                nm.notify(BREAK_NOTIFICATION_ID, buildBreakNotification(title, body))
                return START_NOT_STICKY
            }
            else -> {
                val title = intent?.getStringExtra(EXTRA_TITLE) ?: "Sa'jaa (سَجَى)"
                val body = intent?.getStringExtra(EXTRA_BODY) ?: "Neuro-acoustic session active"
                val notification = buildPlaybackNotification(title, body)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(
                        PLAYBACK_NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                    )
                } else {
                    startForeground(PLAYBACK_NOTIFICATION_ID, notification)
                }
            }
        }
        return START_STICKY
    }

    private fun ensureChannels() {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (nm.getNotificationChannel(CHANNEL_PLAYBACK) == null) {
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_PLAYBACK,
                    "Sa'jaa Audio Playback",
                    NotificationManager.IMPORTANCE_LOW
                )
            )
        }
        if (nm.getNotificationChannel(CHANNEL_BREAKS) == null) {
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_BREAKS,
                    "Sa'jaa Relax Break Reminders",
                    NotificationManager.IMPORTANCE_HIGH
                )
            )
        }
    }

    private fun launchIntent(): PendingIntent = PendingIntent.getActivity(
        this,
        0,
        Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        },
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    private fun buildPlaybackNotification(title: String, body: String): Notification =
        NotificationCompat.Builder(this, CHANNEL_PLAYBACK)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setOngoing(true)
            .setSilent(true)
            .setContentIntent(launchIntent())
            .build()

    private fun buildBreakNotification(title: String, body: String): Notification =
        NotificationCompat.Builder(this, CHANNEL_BREAKS)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setContentIntent(launchIntent())
            .build()

    companion object {
        const val CHANNEL_PLAYBACK = "sajaa_playback"
        const val CHANNEL_BREAKS = "sajaa_breaks"
        const val PLAYBACK_NOTIFICATION_ID = 1001
        const val BREAK_NOTIFICATION_ID = 1002
        const val ACTION_UPDATE = "io.github.saadmsft.sajaa.UPDATE"
        const val ACTION_STOP = "io.github.saadmsft.sajaa.STOP"
        const val ACTION_BREAK_ALERT = "io.github.saadmsft.sajaa.BREAK_ALERT"
        const val EXTRA_TITLE = "title"
        const val EXTRA_BODY = "body"

        fun updatePlayback(context: Context, title: String, body: String) {
            val i = Intent(context, SajaaPlaybackService::class.java).apply {
                action = ACTION_UPDATE
                putExtra(EXTRA_TITLE, title)
                putExtra(EXTRA_BODY, body)
            }
            runCatching {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    context.startForegroundService(i)
                } else {
                    context.startService(i)
                }
            }
        }

        fun stopPlayback(context: Context) {
            val i = Intent(context, SajaaPlaybackService::class.java).apply {
                action = ACTION_STOP
            }
            runCatching { context.startService(i) }
        }

        fun sendBreakAlert(context: Context, title: String, body: String) {
            val i = Intent(context, SajaaPlaybackService::class.java).apply {
                action = ACTION_BREAK_ALERT
                putExtra(EXTRA_TITLE, title)
                putExtra(EXTRA_BODY, body)
            }
            runCatching { context.startService(i) }
        }
    }
}
