import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { useForm } from 'react-hook-form';
import { router } from 'expo-router';
import { useDispatch } from 'react-redux';
import CustomInput from '../../components/CustomInput';
import { loginSuccess } from '../../redux/authSlice';
import GlassCard from '../../components/GlassCard';

export default function Register() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const dispatch = useDispatch();

  const { control, handleSubmit, watch } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  const onSubmit = (data: any) => {
    dispatch(
      loginSuccess({
        user: {
          uid: 'mock_user_register',
          email: data.email,
          name: data.name || 'New User',
        },
        token: 'mock_token_key',
      })
    );
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Create Account</Text>
        <Text style={styles.subtitle}>Start tracking your finances today</Text>
      </View>

      <GlassCard style={styles.card}>
        <CustomInput
          control={control}
          name="name"
          placeholder="Full Name"
          rules={{ required: 'Name is required' }}
        />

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

        <CustomInput
          control={control}
          name="password"
          placeholder="Password"
          secureTextEntry
          rules={{
            required: 'Password is required',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters',
            },
          }}
        />

        <CustomInput
          control={control}
          name="confirmPassword"
          placeholder="Confirm Password"
          secureTextEntry
          rules={{
            required: 'Please confirm your password',
            validate: (value: string) => value === password || 'Passwords do not match',
          }}
        />

        <TouchableOpacity style={styles.signUpBtn} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.signUpBtnText}>Sign Up</Text>
        </TouchableOpacity>
      </GlassCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.loginText}>Log In</Text>
        </TouchableOpacity>
      </View>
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
    marginTop: 50,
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
    paddingVertical: 24,
  },
  signUpBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  signUpBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  footerText: {
    color: '#8A8D9F',
    fontSize: 15,
  },
  loginText: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
