import { Redirect } from 'expo-router';

export default function RootIndex() {
  // Redirect users to onboarding flow when opening the app
  return <Redirect href="/onboarding" />;
}
