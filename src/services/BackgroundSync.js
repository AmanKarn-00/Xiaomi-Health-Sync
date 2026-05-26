import BackgroundFetch from 'react-native-background-fetch';
import HealthService from './HealthService';
import FirebaseRepository from './FirebaseRepository';
import { subDays } from 'date-fns';

export async function configureBackgroundSync() {
  // Configure the task
  BackgroundFetch.configure(
    {
      minimumFetchInterval: 15,     // every 15 minutes (minimum allowed)
      stopOnTerminate: false,        // keep running after app is closed
      startOnBoot: true,             // start after phone restarts
      enableHeadless: true,          // run without UI
      forceAlarmManager: true,       // more reliable on Android
      requiredNetworkType: BackgroundFetch.NETWORK_TYPE_ANY,
    },
    async (taskId) => {
      console.log('[BackgroundFetch] task started:', taskId);
      try {
        await HealthService.initialize();
        // Sync today and yesterday
        for (let i = 0; i < 2; i++) {
          const date = subDays(new Date(), i);
          const data = await HealthService.getAllDataForDate(date);
          await FirebaseRepository.uploadHealthData(date, data);
        }
        console.log('[BackgroundFetch] sync complete');
      } catch (e) {
        console.log('[BackgroundFetch] error:', e.message);
      }
      // Must call finish
      BackgroundFetch.finish(taskId);
    },
    (taskId) => {
      // Timeout handler
      console.log('[BackgroundFetch] timeout:', taskId);
      BackgroundFetch.finish(taskId);
    }
  );
}

// Headless task — runs even when app is closed
export const BackgroundFetchHeadlessTask = async (event) => {
  const taskId = event.taskId;
  console.log('[BackgroundFetch Headless] task:', taskId);
  try {
    await HealthService.initialize();
    const data = await HealthService.getAllDataForDate(new Date());
    await FirebaseRepository.uploadHealthData(new Date(), data);
  } catch (e) {
    console.log('[BackgroundFetch Headless] error:', e.message);
  }
  BackgroundFetch.finish(taskId);
};