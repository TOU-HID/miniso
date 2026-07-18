import { createNavigationContainerRef } from '@react-navigation/native';
import { AppStackParamList } from '@/shared/navigation/types';

// The notification-tap handler lives outside any screen component, so it has no
// `navigation` prop of its own — this ref is the one way to navigate imperatively from
// there. Attached to <NavigationContainer ref={navigationRef}> in RootNavigator.
export const navigationRef = createNavigationContainerRef<AppStackParamList>();

function waitForNavigationReady(timeoutMs = 3000): Promise<boolean> {
  if (navigationRef.isReady()) return Promise.resolve(true);

  return new Promise((resolve) => {
    const start = Date.now();
    const interval = setInterval(() => {
      if (navigationRef.isReady()) {
        clearInterval(interval);
        resolve(true);
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(interval);
        resolve(false);
      }
    }, 100);
  });
}

// Waits briefly for the container to mount before navigating — relevant right after a
// cold start, where a notification tap can be handled before NavigationContainer has
// finished its first render.
export async function navigateToPostDetail(postId: string): Promise<void> {
  const ready = await waitForNavigationReady();
  if (!ready) return;
  navigationRef.navigate('PostDetail', { postId });
}
