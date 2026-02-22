import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, SafeAreaView, Switch, Alert } from 'react-native';

export default function Dashboard() {
  const [isScanning, setIsScanning] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [threatLevel, setThreatLevel] = useState(0.1);
  const [serviceEnabled, setServiceEnabled] = useState(false);

  const scanUrl = async () => {
    if (!urlInput.trim()) {
      Alert.alert('Error', 'Please enter a URL');
      return;
    }

    setIsScanning(true);
    
    // Simulate scanning
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsScanning(false);
    Alert.alert('✅ Scan Complete', 'URL appears safe!');
  };

  const testUrls = [
    'https://secure-verify-bank.top/login',
    'https://paypal-security-alert.xyz/verify',
    'https://google.com',
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.icon}>🛡️</Text>
          <Text style={styles.title}>Guardian AI</Text>
          <Text style={styles.subtitle}>Real-Time Security Suite</Text>
          
          <View style={styles.serviceToggle}>
            <Text style={styles.toggleLabel}>Background Protection</Text>
            <Switch
              value={serviceEnabled}
              onValueChange={setServiceEnabled}
              trackColor={{ false: '#3A3A3C', true: '#0A84FF' }}
              thumbColor={serviceEnabled ? '#30D158' : '#8E8E93'}
            />
          </View>
          
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: isScanning ? '#0A84FF' : '#30D158' }]} />
            <Text style={styles.statusText}>
              {isScanning ? 'SCANNING...' : serviceEnabled ? 'ACTIVE PROTECTION' : 'PROTECTION PAUSED'}
            </Text>
          </View>
        </View>

        <View style={styles.scanSection}>
          <Text style={styles.sectionTitle}>URL Scanner</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter URL to scan..."
            placeholderTextColor="#8E8E93"
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable 
            style={[styles.scanButton, isScanning && styles.scanButtonDisabled]} 
            onPress={scanUrl}
            disabled={isScanning}
          >
            <Text style={styles.scanButtonText}>
              {isScanning ? '⏳ SCANNING...' : '🔍 SCAN URL'}
            </Text>
          </Pressable>

          <View style={styles.testSection}>
            <Text style={styles.testTitle}>Quick Test URLs:</Text>
            {testUrls.map((url, index) => (
              <Pressable
                key={index}
                style={styles.testButton}
                onPress={() => setUrlInput(url)}
              >
                <Text style={styles.testButtonText} numberOfLines={1}>{url}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🚀 Getting Started</Text>
          <Text style={styles.infoText}>
            1. Enter a URL above{'\n'}
            2. Tap "SCAN URL" to check for threats{'\n'}
            3. Enable Background Protection for real-time monitoring
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  serviceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 12,
  },
  toggleLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  scanSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#2C2C2E',
    color: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  scanButton: {
    backgroundColor: '#0A84FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  scanButtonDisabled: {
    opacity: 0.5,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  testSection: {
    marginTop: 24,
  },
  testTitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  testButton: {
    backgroundColor: '#2C2C2E',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  testButtonText: {
    color: '#0A84FF',
    fontSize: 12,
  },
  infoBox: {
    backgroundColor: '#2C2C2E',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0A84FF',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 22,
  },
});
