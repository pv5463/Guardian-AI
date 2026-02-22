package com.guardianai.services

import android.app.*
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.guardianai.R
import com.guardianai.MainActivity

/**
 * Foreground Service that runs continuously with persistent notification
 * Implements battery optimization with Sleep Mode
 */
class GuardianForegroundService : Service() {

    companion object {
        const val CHANNEL_ID = "GuardianAIChannel"
        const val NOTIFICATION_ID = 1001
        const val ACTION_START = "ACTION_START"
        const val ACTION_STOP = "ACTION_STOP"
        
        private var isRunning = false
        
        fun isServiceRunning(): Boolean = isRunning
        
        fun startService(context: Context) {
            val intent = Intent(context, GuardianForegroundService::class.java).apply {
                action = ACTION_START
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }
        
        fun stopService(context: Context) {
            val intent = Intent(context, GuardianForegroundService::class.java).apply {
                action = ACTION_STOP
            }
            context.startService(intent)
        }
    }

    private var wakeLock: PowerManager.WakeLock? = null
    private var screenStateReceiver: ScreenStateReceiver? = null
    private var threatMonitor: ThreatMonitor? = null

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        
        // Initialize threat monitor
        threatMonitor = ThreatMonitor(this)
        
        // Register screen state receiver for battery optimization
        screenStateReceiver = ScreenStateReceiver(threatMonitor)
        registerReceiver(screenStateReceiver, android.content.IntentFilter().apply {
            addAction(Intent.ACTION_SCREEN_ON)
            addAction(Intent.ACTION_SCREEN_OFF)
        })
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                startForegroundService()
                isRunning = true
            }
            ACTION_STOP -> {
                stopForegroundService()
                isRunning = false
            }
        }
        return START_STICKY
    }

    private fun startForegroundService() {
        // Acquire wake lock for critical threat detection
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "GuardianAI::ThreatDetectionWakeLock"
        ).apply {
            acquire(10 * 60 * 1000L) // 10 minutes
        }

        val notification = createNotification(
            "Guardian AI Active",
            "Real-time protection enabled",
            NotificationCompat.PRIORITY_LOW
        )

        startForeground(NOTIFICATION_ID, notification)
        
        // Start threat monitoring
        threatMonitor?.start()
    }

    private fun stopForegroundService() {
        wakeLock?.let {
            if (it.isHeld) {
                it.release()
            }
        }
        
        threatMonitor?.stop()
        
        stopForeground(true)
        stopSelf()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Guardian AI Protection",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Continuous security monitoring"
                setShowBadge(false)
            }

            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(
        title: String,
        content: String,
        priority: Int
    ): Notification {
        val intent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(content)
            .setSmallIcon(R.drawable.ic_shield)
            .setContentIntent(pendingIntent)
            .setPriority(priority)
            .setOngoing(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build()
    }

    fun updateNotification(title: String, content: String, priority: Int) {
        val notification = createNotification(title, content, priority)
        val notificationManager = getSystemService(NotificationManager::class.java)
        notificationManager.notify(NOTIFICATION_ID, notification)
    }

    override fun onDestroy() {
        super.onDestroy()
        
        wakeLock?.let {
            if (it.isHeld) {
                it.release()
            }
        }
        
        screenStateReceiver?.let {
            unregisterReceiver(it)
        }
        
        threatMonitor?.stop()
        isRunning = false
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
