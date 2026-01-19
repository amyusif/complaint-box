// Root Layout with Redux Provider and Auth Logic
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider, useSelector } from 'react-redux';
import { Loading } from './components/Loading';
import { useColorScheme } from './hooks/useColorScheme';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { store, useAppDispatch } from './store';
import { checkStoredAuth } from './store/slices/authSlice';

// Network Status Banner Component
function NetworkStatusBanner() {
  const { isOnline } = useNetworkStatus();

  if (isOnline !== false) return null;

  return (
    <Text
      style={{
        backgroundColor: '#FF3B30',
        color: '#FFFFFF',
        textAlign: 'center',
        padding: 8,
        fontSize: 12,
        fontWeight: '600',
      }}
    >
      📡 No Internet Connection - Working Offline
    </Text>
  );
}

// Auth Navigation Logic
function RootLayoutNav() {
  const dispatch = useAppDispatch();
  const segments = useSegments();
  const router = useRouter();
  
  const { isAuthenticated, user, isLoading } = useSelector((state: any) => state.auth);
  const colorScheme = useColorScheme();

  useEffect(() => {
    // Check for stored user on app load
    dispatch(checkStoredAuth());
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';
    const inAdminGroup = segments[0] === '(admin)';

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to auth
      router.replace('/(auth)/onboarding');
    } else if (isAuthenticated) {
      const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
      
      // Don't redirect if on create-complaint or other allowed routes
      const isOnAllowedRoute = segments[0] === 'create-complaint' || segments[0] === 'complaint';
      
      if (isOnAllowedRoute) {
        // Allow navigation to these routes
        return;
      }
      
      if (isAdmin && !inAdminGroup) {
        router.replace('/(admin)/dashboard');
      } else if (!isAdmin && !inTabsGroup) {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, segments, isLoading, user]);

  if (isLoading) {
    return <Loading fullScreen text="Loading..." />;
  }

  return (
    <>
      <NetworkStatusBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen 
          name="create-complaint" 
          options={{ 
            headerShown: true,
            presentation: 'modal',
            title: 'New Complaint',
            headerStyle: { backgroundColor: '#000000' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: 'bold' },
          }} 
        />
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <RootLayoutNav />
      </Provider>
    </GestureHandlerRootView>
  );
}
