import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import BackgroundFetch from 'react-native-background-fetch';
import { BackgroundFetchHeadlessTask } from './src/services/BackgroundSync';

// Register main app
AppRegistry.registerComponent(appName, () => App);

// Register headless background task
BackgroundFetch.registerHeadlessTask(BackgroundFetchHeadlessTask);