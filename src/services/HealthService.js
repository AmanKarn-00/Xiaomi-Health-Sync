// src/services/HealthService.js
import {
  initialize,
  requestPermission,
  readRecords,
  getSdkStatus,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';
import { startOfDay, endOfDay } from 'date-fns';

class HealthService {
  isInitialized = false;

  async initialize() {
    const status = await getSdkStatus();
    if (status !== SdkAvailabilityStatus.SDK_AVAILABLE) {
      throw new Error('Health Connect is not available on this device.');
    }
    await initialize();
    this.isInitialized = true;
  }

  async requestPermissions() {
    return await requestPermission([
      { accessType: 'read', recordType: 'HeartRate' },
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'OxygenSaturation' },
      { accessType: 'read', recordType: 'BloodPressure' },
      { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
    ]);
  }

  async getHeartRate(date) {
    const start = startOfDay(date).toISOString();
    const end = endOfDay(date).toISOString();
    const result = await readRecords('HeartRate', {
      timeRangeFilter: { operator: 'between', startTime: start, endTime: end },
    });
    return result.records.flatMap((r) =>
      r.samples.map((s) => ({ timestamp: s.time, bpm: s.beatsPerMinute }))
    );
  }

  async getSteps(date) {
    const start = startOfDay(date).toISOString();
    const end = endOfDay(date).toISOString();
    const result = await readRecords('Steps', {
      timeRangeFilter: { operator: 'between', startTime: start, endTime: end },
    });
    return result.records.reduce((sum, r) => sum + r.count, 0);
  }

  async getSleep(date) {
    const start = startOfDay(date).toISOString();
    const end = endOfDay(date).toISOString();
    const result = await readRecords('SleepSession', {
      timeRangeFilter: { operator: 'between', startTime: start, endTime: end },
    });
    return result.records.map((r) => ({
      startTime: r.startTime,
      endTime: r.endTime,
      stages: r.stages?.map((s) => ({
        start: s.startTime,
        end: s.endTime,
        type: s.stage,
      })) || [],
    }));
  }

  async getSpo2(date) {
    const start = startOfDay(date).toISOString();
    const end = endOfDay(date).toISOString();
    const result = await readRecords('OxygenSaturation', {
      timeRangeFilter: { operator: 'between', startTime: start, endTime: end },
    });
    return result.records.map((r) => ({
      timestamp: r.time,
      percentage: r.percentage,
    }));
  }

  async getCalories(date) {
    const start = startOfDay(date).toISOString();
    const end = endOfDay(date).toISOString();
    const result = await readRecords('ActiveCaloriesBurned', {
      timeRangeFilter: { operator: 'between', startTime: start, endTime: end },
    });
    return result.records.reduce((sum, r) => sum + r.energy.inKilocalories, 0);
  }

  async getAllDataForDate(date) {
    const [heartRate, steps, sleep, spo2, calories] = await Promise.all([
      this.getHeartRate(date),
      this.getSteps(date),
      this.getSleep(date),
      this.getSpo2(date),
      this.getCalories(date),
    ]);
    return { heartRate, steps, sleep, spo2, calories };
  }
}

export default new HealthService();