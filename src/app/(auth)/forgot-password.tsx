import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { useForm } from 'react-hook-form';
import { router } from 'expo-router';
import CustomInput from '../../components/CustomInput';
import GlassCard from '../../components/GlassCard';

export default function ForgotPassword() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { control, handleSubmit } = useForm({
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = (data: any) => {
    Alert.alert(
      'Recovery Email Sent',
      `If an account exists with ${data.email}, a password reset link has been dispatched.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Password Reset</Text>
        <Text style={styles.subtitle}>Enter your email to receive recovery instructions</Text>
      </View>

      <GlassCard style={styles.card}>
        <CustomInput
          control={control}
          name="email"
          placeholder="Email Address"
          keyboardType="email-address"
          rules={{
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address',
            },
          }}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.submitBtnText}>Send Instructions</Text>
        </TouchableOpacity>
      </GlassCard>

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  header: {
    marginTop: 80,
    gap: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#8A8D9F',
  },
  card: {
    paddingVertical: 32,
  },
  submitBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backBtn: {
    alignSelf: 'center',
    marginBottom: 40,
  },
  backText: {
    color: '#8A8D9F',
    fontWeight: '600',
    fontSize: 15,
  },
});
