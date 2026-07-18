import { registerRootComponent } from 'expo';

import App from './App';
import { registerBackgroundNotificationTask } from './src/features/notifications/services/backgroundTask';

// Defines the task (module-scope side effect of the import above) and registers it with
// the OS. Must happen here, not inside a component — see backgroundTask.ts / plan.md
// section 7.5. Android-only; no-ops on iOS.
void registerBackgroundNotificationTask();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
