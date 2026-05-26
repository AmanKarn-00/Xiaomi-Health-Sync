// src/screens/HomeScreen.js
import React, { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ScrollView, SafeAreaView
} from 'react-native';
import { useHealthSync } from '../hooks/useHealthSync';
import { configureBackgroundSync } from '../services/BackgroundSync';
import LocationService from '../services/LocationService';

export default function HomeScreen() {
  const { state, initialize, syncToday, syncLastNDays } = useHealthSync();

useEffect(() => {
    initialize().then(() => {
      console.log('Initialized successfully');
    }).catch((err) => {
      console.log('Init error:', err.message);
    });

    // Start background sync
    configureBackgroundSync().then(() => {
      console.log('Background sync configured');
    }).catch((err) => {
      console.log('Background sync error:', err.message);
    });
  }, []);

  const isLoading = state.status === 'loading';

  const getCardStyle = () => {
    switch(state.status) {
      case 'loading': return styles.cardLoading;
      case 'success': return styles.cardSuccess;
      case 'error':   return styles.cardError;
      default:        return styles.cardIdle;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>Xiaomi Health Sync</Text>
        <Text style={styles.subtitle}>Sync your watch data to Firebase</Text>

        {/* Status Card */}
        <View style={[styles.card, getCardStyle()]}>
          <View style={styles.cardRow}>
            {isLoading && <ActivityIndicator size="small" color="#fff" />}
            <Text style={styles.statusText}>{state.message}</Text>
          </View>
          {isLoading && (
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${state.progress}%` }]} />
            </View>
          )}
        </View>

        {/* Sync Buttons */}
        <TouchableOpacity
          style={[styles.button, styles.primaryButton, isLoading && styles.disabled]}
          onPress={syncToday}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>⚡ Sync Today</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton, isLoading && styles.disabled]}
          onPress={() => syncLastNDays(7)}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>📅 Sync Last 7 Days</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton, isLoading && styles.disabled]}
          onPress={() => syncLastNDays(30)}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>🗓 Sync Last 30 Days</Text>
        </TouchableOpacity>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>BEFORE SYNCING</Text>
          <Text style={styles.infoText}>1. Open Mi Fitness app</Text>
          <Text style={styles.infoText}>2. Go to Profile → Settings → Privacy & Security</Text>
          <Text style={styles.infoText}>3. Tap Health Connect → enable all toggles</Text>
          <Text style={styles.infoText}>4. Make sure watch is synced in Mi Fitness</Text>
        </View>
<TouchableOpacity
  style={[styles.button, { backgroundColor: '#333' }]}
  onPress={async () => {
    try {
      const loc = await LocationService.getLocationWithAddress();
      alert('Location: ' + JSON.stringify(loc));
    } catch (e) {
      alert('Location error: ' + e.message);
    }
  }}
>
  <Text style={styles.buttonText}>📍 Test Location</Text>
</TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  container: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 32, fontWeight: '800', color: '#fff', marginTop: 16 },
  subtitle: { fontSize: 14, color: '#555', marginBottom: 32 },
  card: { borderRadius: 14, padding: 16, marginBottom: 28 },
  cardIdle:    { backgroundColor: '#1a1a1a' },
  cardLoading: { backgroundColor: '#0d2a45' },
  cardSuccess: { backgroundColor: '#0d3320' },
  cardError:   { backgroundColor: '#3a0d0d' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusText: { color: '#ccc', fontSize: 14, flex: 1, marginLeft: 4 },
  progressBar: {
    height: 4, backgroundColor: '#ffffff22',
    borderRadius: 2, marginTop: 12, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#4a9eff', borderRadius: 2 },
  button: {
    paddingVertical: 18, borderRadius: 14,
    alignItems: 'center', marginBottom: 12,
  },
  primaryButton:   { backgroundColor: '#FF6100' },
  secondaryButton: { backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#2a2a2a' },
  disabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  infoBox: {
    marginTop: 24, backgroundColor: '#111',
    borderRadius: 14, padding: 18,
    borderWidth: 1, borderColor: '#222',
  },
  infoTitle: {
    color: '#888', fontSize: 12, fontWeight: '700',
    letterSpacing: 1, marginBottom: 10
  },
  infoText: { color: '#555', fontSize: 13, lineHeight: 24 },
});