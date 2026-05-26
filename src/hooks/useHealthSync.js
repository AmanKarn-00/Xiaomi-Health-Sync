import { useState, useCallback, useRef } from 'react';
import { subDays } from 'date-fns';
import HealthService from '../services/HealthService';
import FirebaseRepository from '../services/FirebaseRepository';
import LocationService from '../services/LocationService';

export function useHealthSync() {
  const [state, setState] = useState({
    status: 'idle',
    message: 'Ready to sync',
    progress: 0,
  });

  const currentStep = useRef('');

  const initialize = useCallback(async () => {
    try {
      await HealthService.initialize();
      await HealthService.requestPermissions();
      await LocationService.requestPermission(); // ← add this
      setState({ status: 'idle', message: 'Ready to sync', progress: 0 });
    } catch (e) {
      setState({ status: 'error', message: 'Init error: ' + e.message, progress: 0 });
    }
  }, []);

  const syncDate = useCallback(async (date) => {
    try {
      // Run location AND health data in parallel
      currentStep.current = 'Fetching all data';
      setState(s => ({ ...s, message: 'Fetching data...' }));

      const [
        location,
        heartRate,
        steps,
        sleep,
        spo2,
        calories
      ] = await Promise.all([
        // Location with 10 second timeout
        LocationService.getLocationWithAddress().catch(e => {
          console.log('Location failed:', e.message);
          return null;
        }),
        HealthService.getHeartRate(date).catch(() => []),
        HealthService.getSteps(date).catch(() => 0),
        HealthService.getSleep(date).catch(() => []),
        HealthService.getSpo2(date).catch(() => []),
        HealthService.getCalories(date).catch(() => 0),
      ]);

      currentStep.current = 'Uploading to Firebase';
      setState(s => ({ ...s, message: 'Uploading to Firebase...' }));
      
      await FirebaseRepository.uploadHealthData(date, {
        heartRate, steps, sleep, spo2, calories, location
      });

    } catch (e) {
      throw new Error(`Failed at "${currentStep.current}": ${e.message}`);
    }
  }, []);

  const syncToday = useCallback(async () => {
    setState({ status: 'loading', message: 'Starting sync...', progress: 0 });
    try {
      await syncDate(new Date());
      setState({ status: 'success', message: 'Today synced ✓', progress: 100 });
    } catch (e) {
      setState({ status: 'error', message: e.message, progress: 0 });
    }
  }, [syncDate]);

  const syncLastNDays = useCallback(async (n = 7) => {
    setState({ status: 'loading', message: `Syncing last ${n} days...`, progress: 0 });
    try {
      for (let i = 0; i < n; i++) {
        const date = subDays(new Date(), i);
        setState(s => ({
          ...s,
          message: `Syncing day ${i + 1} of ${n}...`,
          progress: Math.round(((i + 1) / n) * 100),
        }));
        await syncDate(date);
      }
      setState({ status: 'success', message: `Last ${n} days synced ✓`, progress: 100 });
    } catch (e) {
      setState({ status: 'error', message: e.message, progress: 0 });
    }
  }, [syncDate]);

  return { state, initialize, syncToday, syncLastNDays };
}