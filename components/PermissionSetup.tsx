import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { NativeGuardianService } from '@/services/NativeGuardianService';

interface PermissionSetupProps {
  onComplete: () => void;
}

/**
 * Permission setup wizard for Guardian AI
 * Requests SYSTEM_ALERT_WINDOW and BIND_ACCESSIBILITY_SERVICE
 */
export default function PermissionSetup({ onComplete }: PermissionSetupProps) {
  const [hasSystemAlert, setHasSystemAlert] = useState(false);
  const [hasAccessibility, setHasAccessibility] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    setIsChecking(true);
    
    const systemAlert = await NativeGuardianService.hasSystemAlertPermission();
    const accessibility = await NativeGuardianService.isAccessibilityServiceEnabled();
    
    setHasSystemAlert(systemAlert);
    setHasAccessibility(accessibility);
    setIsChecking(false);
    
    if (systemAlert && accessibility) {
      onComplete();
    }
  };

  const requestSystemAlertPermission = async () => {
    Alert.alert(
      'Display Over Other Apps',
      'Guardian AI needs permission to display alerts over other apps to protect you from threats in real-time.\n\n' +
      'This permission allows the app to show a warning screen when a phishing link or dark pattern is detected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Grant Permission',
          onPress: async () => {
            const granted = await NativeGuardianService.requestSystemAlertPermission();
            if (granted) {
              setHasSystemAlert(true);
            } else {
              // Permission settings opened, check again after user returns
              setTimeout(checkPermissions, 1000);
            }
          }
        }
      ]
    );
  };

  const requestAccessibilityPermission = async () => {
    Alert.alert(
      'Accessibility Service',
      'Guardian AI needs accessibility permission to monitor your screen for threats.\n\n' +
      'Privacy First:\n' +
      '• All processing happens on your device\n' +
      '• Only high-risk apps are monitored\n' +
      '• Data is hashed locally before analysis\n' +
      '• You maintain full control',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: async () => {
            await NativeGuardianService.openAccessibilitySettings();
            // Check again after user returns
            setTimeout(checkPermissions, 1000);
          }
        }
      ]
    );
  };

  if (Platform.OS !== 'android') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Platform Not Supported</Text>
        <Text style={styles.description}>
          Native security features are only available on Android.
        </Text>
      </View>
    );
  }

  if (isChecking) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Checking Permissions...</Text>
      </View>
    );
  }

  const allGranted = hasSystemAlert && hasAccessibility;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🛡️</Text>
      <Text style={styles.title}>Setup Guardian AI</Text>
      <Text style={styles.subtitle}>
        Grant permissions to enable real-time protection
      </Text>

      <View style={styles.permissionList}>
        {/* System Alert Permission */}
        <View style={styles.permissionItem}>
          <View style={styles.permissionHeader}>
            <Text style={styles.permissionIcon}>
              {hasSystemAlert ? '✅' : '⚠️'}
            </Text>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Display Over Apps</Text>
              <Text style={styles.permissionDescription}>
                Show threat alerts over other apps
              </Text>
            </View>
          </View>
          
          {!hasSystemAlert && (
            <Pressable
              style={styles.permissionButton}
              onPress={requestSystemAlertPermission}
            >
              <Text style={styles.permissionButtonText}>Grant Permission</Text>
            </Pressable>
          )}
        </View>

        {/* Accessibility Permission */}
        <View style={styles.permissionItem}>
          <View style={styles.permissionHeader}>
            <Text style={styles.permissionIcon}>
              {hasAccessibility ? '✅' : '⚠️'}
            </Text>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Accessibility Service</Text>
              <Text style={styles.permissionDescription}>
                Monitor screen for threats (local-first)
              </Text>
            </View>
          </View>
          
          {!hasAccessibility && (
            <Pressable
              style={styles.permissionButton}
              onPress={requestAccessibilityPermission}
            >
              <Text style={styles.permissionButtonText}>Enable Service</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.privacyNote}>
        <Text style={styles.privacyTitle}>🔒 Privacy Guarantee</Text>
        <Text style={styles.privacyText}>
          • All text is hashed locally before analysis{'\n'}
          • No data sent unless threat confirmed{'\n'}
          • You can disable anytime in settings
        </Text>
      </View>

      {allGranted && (
        <Pressable style={styles.continueButton} onPress={onComplete}>
          <Text style={styles.continueButtonText}>Continue to Dashboard</Text>
        </Pressable>
      )}

      <Pressable style={styles.refreshButton} onPress={checkPermissions}>
        <Text style={styles.refreshButtonText}>🔄 Refresh Status</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 24,
    justifyContent: 'center',
  },
  icon: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 32,
  },
  description: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  permissionList: {
    marginBottom: 24,
  },
  permissionItem: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  permissionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  permissionIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  permissionButton: {
    backgroundColor: '#0A84FF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  privacyNote: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#30D158',
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  privacyText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: '#30D158',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 12,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#0A84FF',
    fontSize: 14,
  },
});
