import { NativeModules, Platform } from 'react-native';

const { GuardianService } = NativeModules;

/**
 * TypeScript interface for native Guardian service
 */
export interface NativeGuardianServiceInterface {
  startForegroundService(): Promise<boolean>;
  stopForegroundService(): Promise<boolean>;
  isServiceRunning(): Promise<boolean>;
  isAccessibilityServiceEnabled(): Promise<boolean>;
  requestSystemAlertPermission(): Promise<boolean>;
  hasSystemAlertPermission(): Promise<boolean>;
  openAccessibilitySettings(): Promise<boolean>;
}

/**
 * Native Guardian Service wrapper
 * Provides access to Android foreground service and accessibility service
 */
class NativeGuardianServiceImpl implements NativeGuardianServiceInterface {
  async startForegroundService(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      console.warn('Foreground service only available on Android');
      return false;
    }
    
    try {
      return await GuardianService.startForegroundService();
    } catch (error) {
      console.error('Failed to start foreground service:', error);
      return false;
    }
  }

  async stopForegroundService(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      return await GuardianService.stopForegroundService();
    } catch (error) {
      console.error('Failed to stop foreground service:', error);
      return false;
    }
  }

  async isServiceRunning(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      return await GuardianService.isServiceRunning();
    } catch (error) {
      console.error('Failed to check service status:', error);
      return false;
    }
  }

  async isAccessibilityServiceEnabled(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      return await GuardianService.isAccessibilityServiceEnabled();
    } catch (error) {
      console.error('Failed to check accessibility service:', error);
      return false;
    }
  }

  async requestSystemAlertPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }
    
    try {
      return await GuardianService.requestSystemAlertPermission();
    } catch (error) {
      console.error('Failed to request system alert permission:', error);
      return false;
    }
  }

  async hasSystemAlertPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }
    
    try {
      return await GuardianService.hasSystemAlertPermission();
    } catch (error) {
      console.error('Failed to check system alert permission:', error);
      return false;
    }
  }

  async openAccessibilitySettings(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      console.warn('Accessibility settings only available on Android');
      return false;
    }
    
    try {
      return await GuardianService.openAccessibilitySettings();
    } catch (error) {
      console.error('Failed to open accessibility settings:', error);
      return false;
    }
  }
}

export const NativeGuardianService = new NativeGuardianServiceImpl();
