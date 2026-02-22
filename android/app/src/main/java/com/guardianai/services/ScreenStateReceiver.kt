package com.guardianai.services

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * Battery Optimization: Monitor screen state
 * Only activate service when screen is on
 */
class ScreenStateReceiver(
    private val threatMonitor: ThreatMonitor?
) : BroadcastReceiver() {

    companion object {
        private const val TAG = "ScreenStateReceiver"
    }

    override fun onReceive(context: Context?, intent: Intent?) {
        when (intent?.action) {
            Intent.ACTION_SCREEN_ON -> {
                Log.d(TAG, "Screen ON - Activating threat monitoring")
                threatMonitor?.resume()
            }
            Intent.ACTION_SCREEN_OFF -> {
                Log.d(TAG, "Screen OFF - Pausing threat monitoring")
                threatMonitor?.pause()
            }
        }
    }
}
