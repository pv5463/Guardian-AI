import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Dimensions } from 'react-native';

interface DangerOverlayProps {
  visible: boolean;
  message: string;
  riskScore: number;
}

/**
 * System-alert style overlay that triggers when risk score > 0.85
 * Displays a red "DANGER" banner with pulsing animation
 */
export default function DangerOverlay({ visible, message, riskScore }: DangerOverlayProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Slide in from top
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }).start();

      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Flash animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: false,
          }),
          Animated.timing(flashAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      slideAnim.setValue(-100);
      pulseAnim.setValue(1);
      flashAnim.setValue(0);
    }
  }, [visible]);

  const backgroundColor = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 59, 48, 0.95)', 'rgba(255, 0, 0, 0.98)'],
  });

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.banner,
            {
              transform: [{ translateY: slideAnim }, { scale: pulseAnim }],
              backgroundColor,
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>🚨</Text>
          </View>
          
          <View style={styles.content}>
            <Text style={styles.title}>⚠️ DANGER ⚠️</Text>
            <Text style={styles.subtitle}>CRITICAL THREAT DETECTED</Text>
            
            <View style={styles.riskMeter}>
              <View style={styles.riskMeterBg}>
                <Animated.View
                  style={[
                    styles.riskMeterFill,
                    {
                      width: `${riskScore * 100}%`,
                      opacity: flashAnim,
                    },
                  ]}
                />
              </View>
              <Text style={styles.riskText}>
                {(riskScore * 100).toFixed(0)}% RISK
              </Text>
            </View>
            
            <Text style={styles.message}>{message}</Text>
            
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                🛡️ Guardian AI has blocked this threat
              </Text>
              <Text style={styles.warningSubtext}>
                Do not proceed unless you are absolutely certain
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Overlay dimming */}
        <View style={styles.dimOverlay} />
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  dimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: -1,
  },
  banner: {
    width: width,
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 60,
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    letterSpacing: 2,
    marginBottom: 20,
    opacity: 0.9,
  },
  riskMeter: {
    width: '100%',
    marginBottom: 20,
  },
  riskMeterBg: {
    width: '100%',
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  riskMeterFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
  },
  riskText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 2,
  },
  message: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  warningBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    width: '100%',
  },
  warningText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
  },
  warningSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
});
