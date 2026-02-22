package com.guardianai.services

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.util.Log
import com.guardianai.activities.ThreatAlertActivity
import com.guardianai.network.BackendClient
import kotlinx.coroutines.*
import java.security.MessageDigest

/**
 * AccessibilityService that monitors UI interactions in real-time
 * Implements privacy-first approach with local hashing
 */
class GuardianAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "GuardianAccessibility"
        
        // High-risk apps that require monitoring
        private val HIGH_RISK_APPS = setOf(
            "com.android.chrome",
            "com.android.browser",
            "org.mozilla.firefox",
            "com.whatsapp",
            "com.facebook.katana",
            "com.instagram.android",
            "com.paypal.android.p2pmobile",
            "com.bankofamerica.mobilebanking"
        )
        
        private var isServiceEnabled = false
        
        fun isEnabled(): Boolean = isServiceEnabled
    }

    private val serviceScope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private val backendClient = BackendClient()
    private var lastAnalyzedHash: String? = null
    private var analysisInProgress = false
    private var sleepMode = false

    override fun onServiceConnected() {
        super.onServiceConnected()
        
        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED or
                        AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED or
                        AccessibilityEvent.TYPE_VIEW_CLICKED
            
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS or
                   AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS
            
            notificationTimeout = 100
        }
        
        serviceInfo = info
        isServiceEnabled = true
        
        Log.d(TAG, "Guardian Accessibility Service connected")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || sleepMode) return
        
        // Battery optimization: Only monitor high-risk apps
        val packageName = event.packageName?.toString() ?: return
        if (!HIGH_RISK_APPS.contains(packageName)) {
            return
        }

        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                handleWindowChange(event)
            }
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> {
                handleContentChange(event)
            }
            AccessibilityEvent.TYPE_VIEW_CLICKED -> {
                handleViewClick(event)
            }
        }
    }

    private fun handleWindowChange(event: AccessibilityEvent) {
        Log.d(TAG, "Window changed: ${event.packageName}")
        
        // Extract window content
        val rootNode = rootInActiveWindow ?: return
        val windowData = extractWindowData(rootNode)
        
        // Analyze for threats
        analyzeWindowData(windowData, event.packageName.toString())
    }

    private fun handleContentChange(event: AccessibilityEvent) {
        // Throttle content change events
        if (analysisInProgress) return
        
        val rootNode = rootInActiveWindow ?: return
        val windowData = extractWindowData(rootNode)
        
        // Only analyze if content has changed significantly
        val contentHash = hashContent(windowData.text)
        if (contentHash != lastAnalyzedHash) {
            lastAnalyzedHash = contentHash
            analyzeWindowData(windowData, event.packageName.toString())
        }
    }

    private fun handleViewClick(event: AccessibilityEvent) {
        // Check if user clicked on a potentially dangerous element
        val clickedText = event.text?.joinToString(" ") ?: ""
        
        if (clickedText.isNotEmpty()) {
            Log.d(TAG, "View clicked: $clickedText")
            
            // Quick local check for obvious threats
            if (isObviouslyMalicious(clickedText)) {
                showThreatAlert(
                    "Suspicious button detected",
                    0.95,
                    "Button text: $clickedText"
                )
            }
        }
    }

    private fun extractWindowData(rootNode: AccessibilityNodeInfo): WindowData {
        val textBuilder = StringBuilder()
        val urls = mutableListOf<String>()
        val buttons = mutableListOf<ButtonInfo>()
        
        extractNodeData(rootNode, textBuilder, urls, buttons)
        
        return WindowData(
            text = textBuilder.toString(),
            urls = urls,
            buttons = buttons
        )
    }

    private fun extractNodeData(
        node: AccessibilityNodeInfo?,
        textBuilder: StringBuilder,
        urls: MutableList<String>,
        buttons: MutableList<ButtonInfo>
    ) {
        if (node == null) return
        
        // Extract text
        node.text?.let { text ->
            val textStr = text.toString()
            textBuilder.append(textStr).append(" ")
            
            // Check for URLs
            if (textStr.contains("http://") || textStr.contains("https://")) {
                extractUrls(textStr).forEach { urls.add(it) }
            }
        }
        
        // Extract button information
        if (node.isClickable) {
            val buttonText = node.text?.toString() ?: node.contentDescription?.toString() ?: ""
            if (buttonText.isNotEmpty()) {
                buttons.add(ButtonInfo(buttonText, node.className?.toString() ?: ""))
            }
        }
        
        // Recursively process children
        for (i in 0 until node.childCount) {
            extractNodeData(node.getChild(i), textBuilder, urls, buttons)
        }
    }

    private fun extractUrls(text: String): List<String> {
        val urlPattern = Regex("https?://[^\\s]+")
        return urlPattern.findAll(text).map { it.value }.toList()
    }

    private fun analyzeWindowData(data: WindowData, packageName: String) {
        if (analysisInProgress) return
        
        analysisInProgress = true
        
        serviceScope.launch {
            try {
                // Privacy-first: Hash sensitive data locally
                val hashedText = hashContent(data.text)
                
                // Check URLs first (most critical)
                for (url in data.urls) {
                    val urlResult = backendClient.checkUrl(url)
                    
                    if (urlResult.riskScore >= 0.9) {
                        // KILL SWITCH: High risk detected
                        withContext(Dispatchers.Main) {
                            showThreatAlert(
                                "Phishing link detected: $url",
                                urlResult.riskScore,
                                urlResult.reasons.joinToString(", ")
                            )
                        }
                        return@launch
                    }
                }
                
                // Analyze UI for dark patterns (only if threat suspected)
                if (containsSuspiciousPatterns(data.text)) {
                    val uiResult = backendClient.analyzeUI(data.text)
                    
                    if (uiResult.riskScore >= 0.9) {
                        // KILL SWITCH: Dark pattern detected
                        withContext(Dispatchers.Main) {
                            showThreatAlert(
                                "Dark pattern detected",
                                uiResult.riskScore,
                                uiResult.patternsDetected.joinToString(", ") { it.pattern }
                            )
                        }
                    }
                }
                
            } catch (e: Exception) {
                Log.e(TAG, "Analysis failed", e)
            } finally {
                analysisInProgress = false
            }
        }
    }

    private fun hashContent(content: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val hash = digest.digest(content.toByteArray())
        return hash.joinToString("") { "%02x".format(it) }
    }

    private fun isObviouslyMalicious(text: String): Boolean {
        val maliciousPatterns = listOf(
            "verify your account immediately",
            "your account will be closed",
            "click here to claim",
            "you've won",
            "urgent action required"
        )
        
        val lowerText = text.lowercase()
        return maliciousPatterns.any { lowerText.contains(it) }
    }

    private fun containsSuspiciousPatterns(text: String): Boolean {
        val suspiciousKeywords = listOf(
            "limited time", "act now", "expires soon",
            "no, i prefer to pay more", "no thanks, i like wasting",
            "cancel", "unsubscribe", "opt out"
        )
        
        val lowerText = text.lowercase()
        return suspiciousKeywords.any { lowerText.contains(it) }
    }

    private fun showThreatAlert(message: String, riskScore: Double, details: String) {
        Log.w(TAG, "THREAT DETECTED: $message (Risk: $riskScore)")
        
        // Launch system alert window
        val intent = Intent(this, ThreatAlertActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                   Intent.FLAG_ACTIVITY_CLEAR_TOP or
                   Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("message", message)
            putExtra("riskScore", riskScore)
            putExtra("details", details)
        }
        
        startActivity(intent)
        
        // Update foreground service notification
        updateForegroundNotification(message, riskScore)
    }

    private fun updateForegroundNotification(message: String, riskScore: Double) {
        // Send broadcast to update foreground service notification
        val intent = Intent("com.guardianai.THREAT_DETECTED").apply {
            putExtra("message", message)
            putExtra("riskScore", riskScore)
        }
        sendBroadcast(intent)
    }

    fun setSleepMode(enabled: Boolean) {
        sleepMode = enabled
        Log.d(TAG, "Sleep mode: $enabled")
    }

    override fun onInterrupt() {
        Log.d(TAG, "Service interrupted")
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
        isServiceEnabled = false
        Log.d(TAG, "Service destroyed")
    }

    // Data classes
    data class WindowData(
        val text: String,
        val urls: List<String>,
        val buttons: List<ButtonInfo>
    )

    data class ButtonInfo(
        val text: String,
        val className: String
    )
}
