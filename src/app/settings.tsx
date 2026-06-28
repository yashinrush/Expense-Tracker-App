import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import { RootState } from '../redux/store';
import { setPinLock } from '../redux/settingsSlice';
import GlassCard from '../components/GlassCard';

export default function Settings() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const dispatch = useDispatch();
  const pinLock = useSelector((state: RootState) => state.settings.pinLock);

  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleSavePin = () => {
    if (pin.length !== 4 || isNaN(Number(pin))) {
      Alert.alert('Error', 'PIN must be exactly 4 digits.');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('Error', 'PIN and Confirm PIN do not match.');
      return;
    }

    dispatch(setPinLock(pin));
    Alert.alert('Success', 'Security PIN has been updated successfully!', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  const handleDisablePin = () => {
    dispatch(setPinLock(null));
    setPin('');
    setConfirmPin('');
    Alert.alert('Success', 'Security PIN has been disabled.', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Security settings</Text>
        <View style={{ width: 44 }} />
      </View>

      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, isDark ? styles.textWhite : styles.textBlack]}>
          {pinLock ? 'Modify Passcode PIN' : 'Set Passcode PIN'}
        </Text>
        <Text style={styles.desc}>
          Protect your financial logs by setting a 4-digit security code. This screen locks automatically on app start.
        </Text>

        <TextInput
          style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
          placeholder="New 4-Digit PIN"
          placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry
          value={pin}
          onChangeText={setPin}
        />

        <TextInput
          style={[styles.input, isDark ? styles.inputDark : styles.inputLight]}
          placeholder="Confirm 4-Digit PIN"
          placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry
          value={confirmPin}
          onChangeText={setConfirmPin}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSavePin}>
          <Text style={styles.saveBtnText}>Update Security PIN</Text>
        </TouchableOpacity>

        {pinLock && (
          <TouchableOpacity style={styles.disableBtn} onPress={handleDisablePin}>
            <Text style={styles.disableBtnText}>Disable Passcode PIN</Text>
          </TouchableOpacity>
        )}
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 50,
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  backBtn: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  card: {
    borderRadius: 28,
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  desc: {
    fontSize: 13,
    color: '#8A8D9F',
    lineHeight: 18,
    marginBottom: 24,
  },
  input: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 8,
  },
  inputLight: {
    backgroundColor: '#F5F6F8',
    borderColor: '#E8EBF0',
    color: '#1C1C1E',
  },
  inputDark: {
    backgroundColor: '#1E2024',
    borderColor: '#2D3035',
    color: '#FFFFFF',
  },
  saveBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  disableBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 90, 95, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  disableBtnText: {
    color: '#FF5A5F',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
