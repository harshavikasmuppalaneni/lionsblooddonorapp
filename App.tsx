// @ts-ignore: Metro resolves this NativeWind stylesheet at runtime.
import './global.css';
import React, { useState } from 'react';
import { Alert, LogBox, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TopNavBar, { NavDestination } from './src/components/TopNavBar';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import AdminRegisterScreen from './src/screens/AdminRegisterScreen';
import {
  DonorForgotPasswordScreen,
  AdminForgotPasswordScreen,
} from './src/screens/ForgotPasswordScreen';
import AboutUsScreen from './src/screens/AboutUsScreen';
import ReferAppScreen from './src/screens/ReferAppScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import BloodDonationFactsScreen from './src/screens/BloodDonationFactsScreen';
import FindDonorsScreen from './src/screens/FindDonorsScreen';
import DashboardScreen from './src/screens/Dashboard';
import DonorProfileScreen from './src/screens/DonorProfileScreen';

import {
  loginDonor,
  registerDonor,
  loginAdmin,
  registerAdmin,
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
  | 'adminLogin'
  | 'adminRegister'
  | 'donorForgotPassword'
  | 'adminForgotPassword'
  | 'about'
  | 'refer'
  | 'adminDashboard'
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

        {currentScreen === 'dashboard' && (
          <DashboardScreen
            onNavigateLogin={() => setCurrentScreen('login')}
            onNavigateRegister={() => setCurrentScreen('register')}
            onNavigateFindDonors={() => setCurrentScreen('findDonors')}
            onNavigateAdmin={() => setCurrentScreen('adminLogin')}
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
            onNavigateAdmin={() => setCurrentScreen('adminLogin')}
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

        {currentScreen === 'adminLogin' && (
          <AdminLoginScreen
            onAdminLogin={async data => {
              try {
                await loginAdmin(data);
                setCurrentScreen('adminDashboard');
              } catch (err: any) {
                Alert.alert('Admin Login Failed', err.message);
              }
            }}
            onForgotPassword={() => setCurrentScreen('adminForgotPassword')}
            onNavigateAdminRegister={() => setCurrentScreen('adminRegister')}
            onNavigateDonorLogin={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'adminRegister' && (
          <AdminRegisterScreen
            onAdminRegister={async data => {
              try {
                await registerAdmin(
                  data as unknown as Parameters<typeof registerAdmin>[0],
                );
                Alert.alert(
                  'Admin Created',
                  `Account created for ${data.username}`,
                );
                setCurrentScreen('adminLogin');
              } catch (err: any) {
                Alert.alert('Admin Registration Failed', err.message);
              }
            }}
            onNavigateAdminLogin={() => setCurrentScreen('adminLogin')}
          />
        )}

        {currentScreen === 'adminDashboard' && (
          <AdminDashboardScreen
            onLogout={() => {
              setAuthToken(null);
              setCurrentScreen('adminLogin');
            }}
          />
        )}

        {currentScreen === 'donorForgotPassword' && (
          <DonorForgotPasswordScreen
            onSuccess={() => setCurrentScreen('login')}
            onBackToLogin={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'adminForgotPassword' && (
          <AdminForgotPasswordScreen
            onSuccess={() => setCurrentScreen('adminLogin')}
            onBackToLogin={() => setCurrentScreen('adminLogin')}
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