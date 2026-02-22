package com.guardianai.services

import android.app.ActivityManager
import android.content.Context
import android.util.Log
import kotlinx.coroutines.*

/**
 * Monitors system state and coordinates threat detection
 * Implements battery optimization strategies
 */
class ThreatMonitor(private val context: Context) {

    companion object {
        private const val TAG = "ThreatMonitor"
        private const val MONITORING_INTERVAL = 5000L // 5 seconds
    }

    private val monitorScope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    private var monitoringJob: Job? = null
    private var isPaused = false

    fun start() {
        Log.d(TAG, "Starting threat monitor")
        
        monitoringJob = monitorScope.launch {
            while (isActive) {
                if (!isPaused) {
                    checkSystemState()
                }
                delay(MONITORING_INTERVAL)
            }
        }
    }

    fun stop() {
        Log.d(TAG, "Stopping threat monitor")
        monitoringJob?.cancel()
        monitorScope.cancel()
    }

    fun pause() {
        isPaused = true
        Log.d(TAG, "Threat monitor paused")
    }

    fun resume() {
        isPaused = false
        Log.d(TAG, "Threat monitor resumed")
    }

    private fun checkSystemState() {
        // Check if high-risk app is in foreground
        val foregroundApp = getForegroundApp()
        
        if (isHighRiskApp(foregroundApp)) {
            Log.d(TAG, "High-risk app in foreground: $foregroundApp")
            // Accessibility service will handle the actual monitoring
        }
    }

    private fun getForegroundApp(): String? {
        val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        
        return try {
            val runningTasks = activityManager.getRunningTasks(1)
            if (runningTasks.isNotEmpty()) {
                runningTasks[0].topActivity?.packageName
            } else {
                null
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to get foreground app", e)
            null
        }
    }

    private fun isHighRiskApp(packageName: String?): Boolean {
        if (packageName == null) return false
        
        val highRiskApps = setOf(
            "com.android.chrome",
            "com.android.browser",
            "org.mozilla.firefox",
            "com.whatsapp",
            "com.facebook.katana",
            "com.instagram.android",
            "com.paypal.android.p2pmobile",
            "com.bankofamerica.mobilebanking"
        )
        
        return highRiskApps.contains(packageName)
    }
}
