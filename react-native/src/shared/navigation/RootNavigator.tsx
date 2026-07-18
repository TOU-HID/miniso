import React from 'react';
import { DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { useAuthStore, useIsAuthenticated } from '@/features/auth/store/authStore';
import { AuthStack } from '@/shared/navigation/AuthStack';
import { AppStack } from '@/shared/navigation/AppStack';
import { navigationRef } from '@/shared/navigation/navigationRef';
import { LoadingView } from '@/shared/components/StateViews';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { colors } from '@/shared/theme/theme';

// Prevents a flash of a mismatched screen-container background during native-stack
// transitions — our own GradientBackground covers each screen's content, this just needs
// to be a plausible-looking backdrop behind/between them.
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bgTop, card: colors.bgTop },
};

export function RootNavigator() {
  const isBootstrapping = useAuthStore((s) => s.isBootstrapping);
  const isAuthenticated = useIsAuthenticated();

  if (isBootstrapping) {
    return (
      <GradientBackground>
        <LoadingView />
      </GradientBackground>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
