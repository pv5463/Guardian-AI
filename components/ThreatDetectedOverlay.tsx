import React from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Animated } from 'react-native';
import { ThreatResult } from '@/services/PhishingInterceptor';

interface ThreatDetectedOverlayProps {
  visible: boolean;
  threat: ThreatResult | null;
  onDismiss: () => void;
  onProceedAnyway: () => void;
}

export default function ThreatDetectedOverlay({
  visible,
  threat,
  onDismiss,
  onProceedAnyway
}: ThreatDetectedOverlayProps) {
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [visible]);

  if (!threat) return null;

  const getRiskColor = (score: number) => {
    if (score >= 0.8) return '#FF3B30'; // Critical Red
    if (score >= 0.5) return '#FF9500'; // Warning Amber
    return '#FFD60A'; // Caution Yellow
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={[styles.icon, { color: getRiskColor(threat.riskScore) }]}>⚠️</Text>
          </Animated.View>

          <Text style={styles.title}>THREAT DETECTED</Text>
          
          <View style={styles.detailsContainer}>
            <Text style={styles.label}>Risk Level:</Text>
            <View style={styles.riskBar}>
              <View 
                style={[
                  styles.riskFill, 
                  { 
                    width: `${threat.riskScore * 100}%`,
                    backgroundColor: getRiskColor(threat.riskScore)
                  }
                ]} 
              />
            </View>
            <Text style={[styles.riskScore, { color: getRiskColor(threat.riskScore) }]}>
              {(threat.riskScore * 100).toFixed(0)}% DANGEROUS
            </Text>

            <Text style={styles.label}>URL:</Text>
            <Text style={styles.url} numberOfLines={2}>{threat.url}</Text>

            <Text style={styles.label}>Reason:</Text>
            <Text style={styles.reason}>{threat.reason}</Text>

            <Text style={styles.label}>Entropy Score:</Text>
            <Text style={styles.entropy}>{threat.entropy.toFixed(2)}</Text>
          </View>

          <View style={styles.buttonContainer}>
            <Pressable 
              style={[styles.button, styles.safeButton]} 
              onPress={onDismiss}
            >
              <Text style={styles.buttonText}>🛡️ BLOCK & GO BACK</Text>
            </Pressable>

            <Pressable 
              style={[styles.button, styles.dangerButton]} 
              onPress={onProceedAnyway}
            >
              <Text style={styles.dangerButtonText}>Proceed Anyway</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderColor: '#FF3B30',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: 2,
  },
  detailsContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  riskBar: {
    height: 8,
    backgroundColor: '#2C2C2E',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  riskFill: {
    height: '100%',
    borderRadius: 4,
  },
  riskScore: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  url: {
    fontSize: 14,
    color: '#FFFFFF',
    backgroundColor: '#2C2C2E',
    padding: 8,
    borderRadius: 8,
    fontFamily: 'monospace',
  },
  reason: {
    fontSize: 14,
    color: '#FF9500',
    fontWeight: '600',
  },
  entropy: {
    fontSize: 14,
    color: '#0A84FF',
    fontWeight: '600',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  safeButton: {
    backgroundColor: '#0A84FF',
  },
  dangerButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  dangerButtonText: {
    color: '#8E8E93',
    fontSize: 14,
  },
});
