import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { useForm } from 'react-hook-form';
import { router } from 'expo-router';
import { useDispatch } from 'react-redux';
import CustomInput from '../../components/CustomInput';
import { loginSuccess } from '../../redux/authSlice';
import GlassCard from '../../components/GlassCard';

export default function Login() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const dispatch = useDispatch();

  const { control, handleSubmit } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data: any) => {
    // Perform authentication logic (mocked)
    dispatch(
      loginSuccess({
        user: {
          uid: 'mock_user_login',
          email: data.email || 'user@expense.com',
          name: data.email ? data.email.split('@')[0].toUpperCase() : 'USER',
        },
        token: 'mock_token_key',
      })
    );
    router.replace('/(tabs)');
  };

  const handleThirdPartyLogin = (provider: string) => {
    // Mimic Firebase OAuth
    dispatch(
      loginSuccess({
        user: {
          uid: `mock_${provider}_uid`,
          email: `${provider}@fintech.com`,
          name: `${provider.toUpperCase()} USER`,
        },
        token: `mock_token_${provider}`,
      })
    );
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Welcome Back</Text>
        <Text style={styles.subtitle}>Enter your details to access your account</Text>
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

        <TouchableOpacity
          style={styles.forgotBtn}
          onPress={() => router.push('/(auth)/forgot-password')}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginBtn} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.loginBtnText}>Log In</Text>
        </TouchableOpacity>
      </GlassCard>

      {/* Social Logins */}
      <View style={styles.socialContainer}>
        <Text style={styles.dividerText}>OR CONNECT WITH</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleThirdPartyLogin('google')}>
            <Text style={[styles.socialBtnText, isDark ? styles.textWhite : styles.textBlack]}>Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleThirdPartyLogin('phone')}>
            <Text style={[styles.socialBtnText, isDark ? styles.textWhite : styles.textBlack]}>Phone</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.signUpText}>Sign Up</Text>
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
    marginTop: 60,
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
    paddingVertical: 28,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
  loginBtn: {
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
  loginBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  socialContainer: {
    alignItems: 'center',
    gap: 16,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8A8D9F',
    letterSpacing: 1.5,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  socialBtn: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(138, 141, 159, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  socialBtnText: {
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
  signUpText: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
