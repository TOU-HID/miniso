import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppStackParamList } from '@/shared/navigation/types';
import { FeedScreen } from '@/features/feed/screens/FeedScreen';
import { CreatePostScreen } from '@/features/posts/screens/CreatePostScreen';
import { PostDetailScreen } from '@/features/posts/screens/PostDetailScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Feed" component={FeedScreen} options={{ headerShown: false }} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
