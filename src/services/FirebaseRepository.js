// src/services/FirebaseRepository.js
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { format } from 'date-fns';

class FirebaseRepository {
  get userId() {
    return auth().currentUser?.uid ?? 'anonymous';
  }

  async signInAnonymously() {
    try {
      if (!auth().currentUser) {
        await auth().signInAnonymously();
        console.log('Signed in anonymously');
      }
    } catch (e) {
      console.log('Auth error:', e.message);
    }
  }

  docRef(date) {
    const dateStr = format(date, 'yyyy-MM-dd');
    return firestore()
      .collection('users')
      .doc(this.userId)
      .collection('health_data')
      .doc(dateStr);
  }

  async uploadHealthData(date, { heartRate, steps, sleep, spo2, calories, location }) {
    await this.signInAnonymously();

    const dateStr = format(date, 'yyyy-MM-dd');

    const avgHR = heartRate.length
      ? Math.round(heartRate.reduce((s, r) => s + r.bpm, 0) / heartRate.length)
      : null;

    const totalSleepMins = sleep.reduce((sum, s) => {
      return sum + (new Date(s.endTime) - new Date(s.startTime)) / 60000;
    }, 0);

    const avgSpo2 = spo2.length
      ? parseFloat((spo2.reduce((s, r) => s + r.percentage, 0) / spo2.length).toFixed(1))
      : null;

    const data = {
      date: dateStr,
      steps: steps ?? 0,
      calories_kcal: Math.round(calories ?? 0),
      avg_heart_rate: avgHR,
      max_heart_rate: heartRate.length ? Math.max(...heartRate.map((r) => r.bpm)) : null,
      min_heart_rate: heartRate.length ? Math.min(...heartRate.map((r) => r.bpm)) : null,
      avg_spo2: avgSpo2,
      total_sleep_minutes: Math.round(totalSleepMins),
      heart_rate_readings: heartRate,
      spo2_readings: spo2,
      sleep_sessions: sleep,
      synced_at: new Date().toISOString(),
      // Location
      location: location ?? null,
    };

    await this.docRef(date).set(data, { merge: true });
    console.log('Uploaded health data for ' + dateStr);
  }
}

export default new FirebaseRepository();