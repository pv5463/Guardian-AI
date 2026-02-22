import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle, Path, Defs, RadialGradient, Stop } from 'react-native-svg';

interface SafetyPulseDashboardProps {
  threatLevel: number; // 0.0 - 1.0
  size?: number;
}

export default function SafetyPulseDashboard({ 
  threatLevel, 
  size = 200 
}: SafetyPulseDashboardProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation - faster when threat level is high
    const pulseDuration = 2000 - (threatLevel * 1500);
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1 + (threatLevel * 0.3),
          duration: pulseDuration,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: pulseDuration,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    ).start();

    // Glow animation - more intense when threat is high
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: threatLevel,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [threatLevel]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const getShieldColor = () => {
    if (threatLevel < 0.3) return '#30D158'; // Green - Safe
    if (threatLevel < 0.6) return '#FFD60A'; // Yellow - Caution
    if (threatLevel < 0.85) return '#FF9500'; // Orange - Warning
    return '#FF3B30'; // Red - Danger
  };

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(48, 209, 88, 0)', `rgba(255, 59, 48, ${threatLevel})`],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Animated glow effect */}
      <Animated.View
        style={[
          styles.glow,
          {
            width: size * 1.4,
            height: size * 1.4,
            backgroundColor: glowColor,
            shadowColor: getShieldColor(),
            shadowOpacity: threatLevel,
            shadowRadius: 40,
          },
        ]}
      />

      {/* Rotating outer ring */}
      <Animated.View
        style={[
          styles.outerRing,
          {
            width: size,
            height: size,
            transform: [{ rotate }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle
            cx="100"
            cy="100"
            r="90"
            stroke={getShieldColor()}
            strokeWidth="2"
            fill="none"
            strokeDasharray="10 5"
            opacity={0.3}
          />
        </Svg>
      </Animated.View>

      {/* Pulsing shield */}
      <Animated.View
        style={[
          styles.shield,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <Svg width={size * 0.6} height={size * 0.6} viewBox="0 0 120 120">
          <Defs>
            <RadialGradient id="shieldGradient" cx="50%" cy="50%">
              <Stop offset="0%" stopColor={getShieldColor()} stopOpacity="0.8" />
              <Stop offset="100%" stopColor={getShieldColor()} stopOpacity="0.2" />
            </RadialGradient>
          </Defs>
          
          {/* Shield shape */}
          <Path
            d="M60 10 L100 30 L100 60 Q100 90 60 110 Q20 90 20 60 L20 30 Z"
            fill="url(#shieldGradient)"
            stroke={getShieldColor()}
            strokeWidth="3"
          />
          
          {/* Checkmark or warning symbol */}
          {threatLevel < 0.5 ? (
            // Checkmark for safe
            <Path
              d="M45 60 L55 70 L75 45"
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : (
            // Exclamation mark for danger
            <>
              <Path
                d="M60 40 L60 65"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <Circle cx="60" cy="80" r="4" fill="#FFFFFF" />
            </>
          )}
        </Svg>
      </Animated.View>

      {/* Threat level indicator rings */}
      <View style={styles.indicatorRings}>
        {[0.25, 0.5, 0.75, 1.0].map((level, index) => (
          <View
            key={index}
            style={[
              styles.indicatorRing,
              {
                width: size * (0.3 + index * 0.15),
                height: size * (0.3 + index * 0.15),
                borderColor: getShieldColor(),
                opacity: threatLevel >= level ? 0.6 : 0.1,
                borderWidth: threatLevel >= level ? 2 : 1,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    borderRadius: 1000,
    elevation: 20,
  },
  outerRing: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shield: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  indicatorRings: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicatorRing: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 1,
  },
});
