import React, { useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import { store, RootState } from '../redux/store';
import { setPinLock } from '../redux/settingsSlice';

const queryClient = new QueryClient();

function PinLockOverlay({ children }: { children: React.ReactNode }) {
  const pinLock = useSelector((state: RootState) => state.settings.pinLock);
  const [enteredPin, setEnteredPin] = useState('');
  const [unlocked, setUnlocked] = useState(!pinLock);

  const handlePinInput = (val: string) => {
    const nextPin = enteredPin + val;
    if (nextPin.length <= 4) {
      setEnteredPin(nextPin);
    }
    
    if (nextPin === pinLock) {
      setUnlocked(true);
    } else if (nextPin.length === 4) {
      // Wrong PIN, reset
      setTimeout(() => setEnteredPin(''), 500);
    }
  };

  if (!unlocked && pinLock) {
    return (
      <View style={styles.pinContainer}>
        <Text style={styles.pinTitle}>Enter Security PIN</Text>
        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                enteredPin.length > idx ? styles.dotFilled : styles.dotEmpty,
              ]}
            />
          ))}
        </View>
        <View style={styles.keypad}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <TouchableOpacity key={num} style={styles.key} onPress={() => handlePinInput(String(num))}>
              <Text style={styles.keyText}>{num}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.key} onPress={() => setEnteredPin('')}>
            <Text style={styles.keyTextSecondary}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.key} onPress={() => handlePinInput('0')}>
            <Text style={styles.keyText}>0</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.key} onPress={() => setEnteredPin(enteredPin.slice(0, -1))}>
            <Text style={styles.keyTextSecondary}>⌫</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

function AppContent() {
  const scheme = useColorScheme();
  const darkMode = useSelector((state: RootState) => state.settings.darkMode);
  const isDark = darkMode; // Toggle from state

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <PinLockOverlay>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(auth)/login" />
          <Stack.Screen name="(auth)/register" />
          <Stack.Screen name="(auth)/forgot-password" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add-transaction" options={{ presentation: 'modal' }} />
          <Stack.Screen name="goals" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="settings" />
        </Stack>
      </PinLockOverlay>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  pinContainer: {
    flex: 1,
    backgroundColor: '#0F1013',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  pinTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 32,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 60,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  dotEmpty: {
    borderColor: '#3A3F4B',
    backgroundColor: 'transparent',
  },
  dotFilled: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  keypad: {
    width: 280,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  key: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#1E2024',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyText: {
    fontSize: 26,
    fontWeight: '600',
    color: '#ffffff',
  },
  keyTextSecondary: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8E8E93',
  },
});
