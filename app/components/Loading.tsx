// Loading Spinner Component
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '../hooks/useColorScheme';

interface LoadingProps {
  size?: 'small' | 'large';
  text?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  size = 'large',
  text,
  fullScreen = false,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  if (fullScreen) {
    return (
      <View
        style={[
          styles.fullScreenContainer,
          { backgroundColor: isDark ? '#000000' : '#FFFFFF' },
        ]}
      >
        <ActivityIndicator size={size} color="#007AFF" />
        {text && (
          <Text style={[styles.text, { color: isDark ? '#FFFFFF' : '#000000' }]}>
            {text}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color="#007AFF" />
      {text && (
        <Text style={[styles.text, { color: isDark ? '#FFFFFF' : '#000000' }]}>
          {text}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    marginTop: 12,
    fontSize: 14,
  },
});
