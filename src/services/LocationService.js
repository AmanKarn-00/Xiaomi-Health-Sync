// src/services/LocationService.js
import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

class LocationService {

  async requestPermission() {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app needs location to track where health data was recorded.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  }

  getCurrentLocation() {
    return new Promise((resolve, reject) => {
      // Try fast network location first
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString(),
          });
        },
        (error) => {
          reject(new Error('Location error: ' + error.message));
        },
        {
          enableHighAccuracy: false,  // ← false = faster, uses network not GPS
          timeout: 8000,
          maximumAge: 300000,         // accept 5 min old location
        }
      );
    });
  }

  // Get human readable address from coordinates
  async getAddressFromCoords(latitude, longitude) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      );
      const data = await response.json();
      return {
        city: data.address?.city || data.address?.town || data.address?.village || 'Unknown',
        district: data.address?.state_district || '',
        country: data.address?.country || '',
        full: data.display_name || '',
      };
    } catch (e) {
      return { city: 'Unknown', district: '', country: '', full: '' };
    }
  }

  async getLocationWithAddress() {
    const coords = await this.getCurrentLocation();
    const address = await this.getAddressFromCoords(
      coords.latitude,
      coords.longitude
    );
    return { ...coords, address };
  }
}

export default new LocationService();