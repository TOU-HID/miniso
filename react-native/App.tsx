import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/shared/navigation/RootNavigator';
import { useBootstrapAuth } from './src/features/auth/hooks/useBootstrapAuth';
import { useSetupNotifications } from './src/features/notifications/hooks/useSetupNotifications';

export default function App() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AppBootstrap />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

// Split out so useBootstrapAuth/useSetupNotifications run inside the QueryClientProvider
// (they use React Query internally via the auth/notifications API calls).
function AppBootstrap() {
  useBootstrapAuth();
  useSetupNotifications();
  return <RootNavigator />;
}
