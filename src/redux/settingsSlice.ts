import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  currency: string;      // 'USD', 'EUR', 'INR', 'GBP'
  language: string;      // 'en', 'es', 'fr', 'hi'
  darkMode: boolean;
  pinLock: string | null; // 4 digit passcode string or null
  biometricsEnabled: boolean;
  notificationsEnabled: boolean;
}

const initialState: SettingsState = {
  currency: 'USD',
  language: 'en',
  darkMode: true,
  pinLock: null,
  biometricsEnabled: false,
  notificationsEnabled: true,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setCurrency(state, action: PayloadAction<string>) {
      state.currency = action.payload;
    },
    setLanguage(state, action: PayloadAction<string>) {
      state.language = action.payload;
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.darkMode = action.payload;
    },
    setPinLock(state, action: PayloadAction<string | null>) {
      state.pinLock = action.payload;
    },
    toggleBiometrics(state) {
      state.biometricsEnabled = !state.biometricsEnabled;
    },
    toggleNotifications(state) {
      state.notificationsEnabled = !state.notificationsEnabled;
    },
    loadLocalSettings(state, action: PayloadAction<Partial<SettingsState>>) {
      return { ...state, ...action.payload };
    }
  }
});

export const {
  setCurrency,
  setLanguage,
  toggleDarkMode,
  setDarkMode,
  setPinLock,
  toggleBiometrics,
  toggleNotifications,
  loadLocalSettings
} = settingsSlice.actions;
export default settingsSlice.reducer;
