import React from 'react';
import { Image, ScrollView, StyleSheet, Text, Switch, TouchableOpacity, View, useColorScheme, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import { RootState } from '../../redux/store';
import { logout } from '../../redux/authSlice';
import { setCurrency, setLanguage, setDarkMode, toggleNotifications } from '../../redux/settingsSlice';
import GlassCard from '../../components/GlassCard';

export default function Profile() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const settings = useSelector((state: RootState) => state.settings);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const toggleTheme = (val: boolean) => {
    dispatch(setDarkMode(val));
  };

  return (
    <ScrollView style={[styles.container, isDark ? styles.bgDark : styles.bgLight]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>Profile</Text>

      {/* User Header Card */}
      <GlassCard style={styles.profileCard}>
        <Image
          source={{
            uri: user?.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          }}
          style={styles.avatar}
        />
        <View style={styles.userInfo}>
          <Text style={[styles.name, isDark ? styles.textWhite : styles.textBlack]}>{user?.name || 'Fintech User'}</Text>
          <Text style={styles.email}>{user?.email || 'yash@fintech.com'}</Text>
        </View>
      </GlassCard>

      {/* Preferences Section */}
      <Text style={styles.sectionHeader}>PREFERENCES</Text>
      <GlassCard style={styles.settingsCard}>
        {/* Dark Mode */}
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, isDark ? styles.textWhite : styles.textBlack]}>Dark Mode</Text>
          <Switch value={settings.darkMode} onValueChange={toggleTheme} trackColor={{ true: '#007AFF' }} />
        </View>

        {/* Currency Selector */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            Alert.alert('Select Currency', 'Choose preferred base currency', [
              { text: 'USD ($)', onPress: () => dispatch(setCurrency('USD')) },
              { text: 'EUR (€)', onPress: () => dispatch(setCurrency('EUR')) },
              { text: 'INR (₹)', onPress: () => dispatch(setCurrency('INR')) },
              { text: 'GBP (£)', onPress: () => dispatch(setCurrency('GBP')) },
            ]);
          }}
        >
          <Text style={[styles.settingLabel, isDark ? styles.textWhite : styles.textBlack]}>Base Currency</Text>
          <Text style={styles.settingVal}>{settings.currency}</Text>
        </TouchableOpacity>

        {/* Language Selector */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            Alert.alert('Select Language', 'Choose preferred app language', [
              { text: 'English', onPress: () => dispatch(setLanguage('en')) },
              { text: 'Spanish', onPress: () => dispatch(setLanguage('es')) },
              { text: 'French', onPress: () => dispatch(setLanguage('fr')) },
            ]);
          }}
        >
          <Text style={[styles.settingLabel, isDark ? styles.textWhite : styles.textBlack]}>Language</Text>
          <Text style={styles.settingVal}>
            {settings.language === 'en' ? 'English' : settings.language === 'es' ? 'Spanish' : 'French'}
          </Text>
        </TouchableOpacity>
      </GlassCard>

      {/* Security & System */}
      <Text style={styles.sectionHeader}>SECURITY & SYSTEM</Text>
      <GlassCard style={styles.settingsCard}>
        {/* Toggle Notification Alerts */}
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, isDark ? styles.textWhite : styles.textBlack]}>Push Notifications</Text>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={() => { dispatch(toggleNotifications()); }}
            trackColor={{ true: '#007AFF' }}
          />
        </View>

        {/* PIN Security */}
        <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/settings')}>
          <Text style={[styles.settingLabel, isDark ? styles.textWhite : styles.textBlack]}>Security & PIN Lock</Text>
          <Text style={styles.settingVal}>{settings.pinLock ? 'Enabled' : 'Disabled'}</Text>
        </TouchableOpacity>
      </GlassCard>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out Account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 50,
    paddingBottom: 40,
    gap: 16,
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  userInfo: {
    gap: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  email: {
    fontSize: 13,
    color: '#8A8D9F',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8A8D9F',
    letterSpacing: 1.2,
    marginTop: 12,
    marginLeft: 4,
  },
  settingsCard: {
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  settingLabel: {
    fontWeight: '600',
    fontSize: 15,
  },
  settingVal: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  logoutBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 90, 95, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#FF5A5F',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
