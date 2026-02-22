package com.guardianai.network

import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

/**
 * Backend API client for threat analysis
 */
class BackendClient {

    companion object {
        private const val TAG = "BackendClient"
        private const val BASE_URL = "http://10.0.2.2:8000" // Android emulator localhost
        private const val TIMEOUT = 5000 // 5 seconds
    }

    suspend fun checkUrl(url: String): UrlCheckResult = withContext(Dispatchers.IO) {
        try {
            val endpoint = URL("$BASE_URL/check-url")
            val connection = endpoint.openConnection() as HttpURLConnection
            
            connection.apply {
                requestMethod = "POST"
                setRequestProperty("Content-Type", "application/json")
                doOutput = true
                connectTimeout = TIMEOUT
                readTimeout = TIMEOUT
            }

            val requestBody = JSONObject().apply {
                put("url", url)
            }

            OutputStreamWriter(connection.outputStream).use { writer ->
                writer.write(requestBody.toString())
                writer.flush()
            }

            val responseCode = connection.responseCode
            if (responseCode == HttpURLConnection.HTTP_OK) {
                val response = BufferedReader(InputStreamReader(connection.inputStream)).use {
                    it.readText()
                }
                
                parseUrlCheckResponse(response)
            } else {
                Log.e(TAG, "URL check failed: $responseCode")
                UrlCheckResult(0.0, 0.0, false, emptyList())
            }
        } catch (e: Exception) {
            Log.e(TAG, "URL check error", e)
            UrlCheckResult(0.0, 0.0, false, emptyList())
        }
    }

    suspend fun analyzeUI(text: String): UIAnalysisResult = withContext(Dispatchers.IO) {
        try {
            val endpoint = URL("$BASE_URL/analyze-ui")
            val connection = endpoint.openConnection() as HttpURLConnection
            
            connection.apply {
                requestMethod = "POST"
                setRequestProperty("Content-Type", "application/json")
                doOutput = true
                connectTimeout = TIMEOUT
                readTimeout = TIMEOUT
            }

            val requestBody = JSONObject().apply {
                put("image_base64", "") // Text-only analysis
                put("text_content", text)
                put("timestamp", System.currentTimeMillis())
            }

            OutputStreamWriter(connection.outputStream).use { writer ->
                writer.write(requestBody.toString())
                writer.flush()
            }

            val responseCode = connection.responseCode
            if (responseCode == HttpURLConnection.HTTP_OK) {
                val response = BufferedReader(InputStreamReader(connection.inputStream)).use {
                    it.readText()
                }
                
                parseUIAnalysisResponse(response)
            } else {
                Log.e(TAG, "UI analysis failed: $responseCode")
                UIAnalysisResult(0.0, emptyList(), "", emptyList())
            }
        } catch (e: Exception) {
            Log.e(TAG, "UI analysis error", e)
            UIAnalysisResult(0.0, emptyList(), "", emptyList())
        }
    }

    private fun parseUrlCheckResponse(json: String): UrlCheckResult {
        val obj = JSONObject(json)
        val riskScore = obj.getDouble("risk_score")
        val entropy = obj.getDouble("entropy")
        val isPhishing = obj.getBoolean("is_phishing")
        
        val reasonsArray = obj.getJSONArray("reasons")
        val reasons = mutableListOf<String>()
        for (i in 0 until reasonsArray.length()) {
            reasons.add(reasonsArray.getString(i))
        }
        
        return UrlCheckResult(riskScore, entropy, isPhishing, reasons)
    }

    private fun parseUIAnalysisResponse(json: String): UIAnalysisResult {
        val obj = JSONObject(json)
        val riskScore = obj.getDouble("risk_score")
        val textExtracted = obj.getString("text_extracted")
        
        val patternsArray = obj.getJSONArray("patterns_detected")
        val patterns = mutableListOf<PatternInfo>()
        for (i in 0 until patternsArray.length()) {
            val patternObj = patternsArray.getJSONObject(i)
            patterns.add(
                PatternInfo(
                    pattern = patternObj.getString("pattern"),
                    severity = patternObj.getString("severity")
                )
            )
        }
        
        val recommendationsArray = obj.getJSONArray("recommendations")
        val recommendations = mutableListOf<String>()
        for (i in 0 until recommendationsArray.length()) {
            recommendations.add(recommendationsArray.getString(i))
        }
        
        return UIAnalysisResult(riskScore, patterns, textExtracted, recommendations)
    }

    data class UrlCheckResult(
        val riskScore: Double,
        val entropy: Double,
        val isPhishing: Boolean,
        val reasons: List<String>
    )

    data class UIAnalysisResult(
        val riskScore: Double,
        val patternsDetected: List<PatternInfo>,
        val textExtracted: String,
        val recommendations: List<String>
    )

    data class PatternInfo(
        val pattern: String,
        val severity: String
    )
}
