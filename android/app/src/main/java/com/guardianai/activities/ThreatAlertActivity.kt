package com.guardianai.activities

import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView
import com.guardianai.R

/**
 * System Alert Window that covers the screen when high-risk threat detected
 * The "Kill Switch" - prevents user from clicking fraudulent buttons
 */
class ThreatAlertActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_threat_alert)
        
        // Make this window appear on top of everything
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        
        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
        )
        
        // Get threat data from intent
        val message = intent.getStringExtra("message") ?: "Threat detected"
        val riskScore = intent.getDoubleExtra("riskScore", 0.0)
        val details = intent.getStringExtra("details") ?: ""
        
        setupUI(message, riskScore, details)
    }

    private fun setupUI(message: String, riskScore: Double, details: String) {
        findViewById<TextView>(R.id.tvThreatTitle).text = "⚠️ DANGER ⚠️"
        findViewById<TextView>(R.id.tvThreatMessage).text = message
        findViewById<TextView>(R.id.tvRiskScore).text = "${(riskScore * 100).toInt()}% RISK"
        findViewById<TextView>(R.id.tvThreatDetails).text = details
        
        // Block button - safe action
        findViewById<Button>(R.id.btnBlock).setOnClickListener {
            // Close the threat alert and return to home
            finish()
            
            // Optionally, go to home screen
            val homeIntent = android.content.Intent(android.content.Intent.ACTION_MAIN).apply {
                addCategory(android.content.Intent.CATEGORY_HOME)
                flags = android.content.Intent.FLAG_ACTIVITY_NEW_TASK
            }
            startActivity(homeIntent)
        }
        
        // Proceed anyway button - dangerous action
        findViewById<Button>(R.id.btnProceed).setOnClickListener {
            // Log the user's decision to proceed despite warning
            android.util.Log.w("ThreatAlert", "User chose to proceed despite risk: $riskScore")
            finish()
        }
    }

    override fun onBackPressed() {
        // Prevent back button from dismissing the alert
        // User must make a conscious choice
    }
}
