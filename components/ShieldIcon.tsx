import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface ShieldIconProps {
  isScanning: boolean;
  size?: number;
}

export default function ShieldIcon({ isScanning, size = 120 }: ShieldIconProps) {
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isScanning) {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.15,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [isScanning]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.shield,
          {
            transform: [{ scale: pulseAnim }, { rotate }],
          },
        ]}
      >
        <View style={[styles.shieldInner, { borderColor: isScanning ? '#0A84FF' : '#30D158' }]}>
          <View style={styles.checkmark}>
            <View style={[styles.checkmarkLine, styles.checkmarkShort]} />
            <View style={[styles.checkmarkLine, styles.checkmarkLong]} />
          </View>
        </View>
      </Animated.View>
      
      {isScanning && (
        <View style={styles.scanRing}>
          <Animated.View style={[styles.ring, { opacity: pulseAnim }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  shield: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shieldInner: {
    width: '80%',
    height: '80%',
    borderWidth: 4,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 132, 255, 0.1)',
  },
  checkmark: {
    width: 40,
    height: 40,
    position: 'relative',
  },
  checkmarkLine: {
    position: 'absolute',
    backgroundColor: '#0A84FF',
    borderRadius: 2,
  },
  checkmarkShort: {
    width: 4,
    height: 16,
    bottom: 12,
    left: 12,
    transform: [{ rotate: '-45deg' }],
  },
  checkmarkLong: {
    width: 4,
    height: 28,
    bottom: 8,
    left: 20,
    transform: [{ rotate: '45deg' }],
  },
  scanRing: {
    position: 'absolute',
    width: '120%',
    height: '120%',
  },
  ring: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: '#0A84FF',
    borderRadius: 100,
  },
});
