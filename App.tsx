// @ts-ignore: Metro resolves this NativeWind stylesheet at runtime.
import './global.css';
import React, { useState } from 'react';
import { Alert, LogBox, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TopNavBar, { NavDestination } from './src/components/TopNavBar';
import HomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/DonorLoginScreen';
import RegisterScreen from './src/screens/DonorRegisterScreen';
import { DonorForgotPasswordScreen } from './src/screens/ForgotPasswordScreen';
import AboutUsScreen from './src/screens/AboutUsScreen';
import ReferAppScreen from './src/screens/ReferAppScreen';
import BloodDonationFactsScreen from './src/screens/BloodDonationFactsScreen';
import FindDonorsScreen from './src/screens/FindBloodDonorsScreen';

import DonorProfileScreen from './src/screens/DonorProfileScreen';

import {
  loginDonor,
  registerDonor,
  setAuthToken,
} from './src/services/api';

LogBox.ignoreLogs([
  'ImageBackground is deprecated and will be removed in a future release.',
]);

type Screen =
  | 'home'
  | 'dashboard'
  | 'login'
  | 'register'
  | 'donorProfile'
  | 'donorForgotPassword'
  | 'about'
  | 'refer'
  | 'facts'
  | 'findDonors';

const SCREENS_WITH_NAVBAR: Screen[] = [
  'dashboard',
  'about',
  'refer',
  'facts',
  'findDonors',
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');

  const handleDrawerNavigate = (destination: NavDestination) => {
    setCurrentScreen(destination);
  };

  const showTopNavBar = SCREENS_WITH_NAVBAR.includes(currentScreen);

  return (
    <SafeAreaProvider>
      <View className="flex-1">
        {showTopNavBar && (
          <TopNavBar
            activeScreen={currentScreen}
            onNavigate={handleDrawerNavigate}
          />
        )}

        {currentScreen === 'home' && (
          <HomeScreen
            onGetStarted={() => setCurrentScreen('login')}
            onBrowseGuest={() => setCurrentScreen('findDonors')}
          />
        )}

        {currentScreen === 'login' && (
          <LoginScreen
            onLogin={async data => {
              try {
                const res = await loginDonor(data);
                Alert.alert('Success', `Welcome back, ${res.donor.fullName}!`);
                setCurrentScreen('donorProfile');
              } catch (err: any) {
                Alert.alert('Login Failed', err.message);
              }
            }}
            onForgotPassword={() => setCurrentScreen('donorForgotPassword')}
            onNavigateRegister={() => setCurrentScreen('register')}
            onBackToWelcome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'donorProfile' && (
          <DonorProfileScreen
            onLogout={() => {
              setAuthToken(null);
              setCurrentScreen('login');
            }}
          />
        )}

        {currentScreen === 'register' && (
          <RegisterScreen
            onRegister={async data => {
              try {
                await registerDonor({
                  ...data,
                  age: Number(data.age),
                });
                Alert.alert(
                  'Registered',
                  `Welcome, ${data.fullName}! Please log in.`,
                );
                setCurrentScreen('login');
              } catch (err: any) {
                Alert.alert('Registration Failed', err.message);
              }
            }}
            onNavigateLogin={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'donorForgotPassword' && (
          <DonorForgotPasswordScreen
            onSuccess={() => setCurrentScreen('login')}
            onBackToLogin={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'about' && <AboutUsScreen />}

        {currentScreen === 'refer' && <ReferAppScreen />}

        {currentScreen === 'facts' && (
          <BloodDonationFactsScreen
            onRegisterDonor={() => setCurrentScreen('register')}
          />
        )}

        {currentScreen === 'findDonors' && <FindDonorsScreen />}
      </View>
    </SafeAreaProvider>
  );
}