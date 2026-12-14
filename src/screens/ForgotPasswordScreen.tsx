import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { forgotPassword, resetPassword } from '../services/api';

export type DonorResetMethod = 'phone' | 'email';
export type AdminResetMethod = 'email' | 'phone' | 'username';
export type UserRole = 'donor' | 'admin';

interface RoleForgotPasswordProps {
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

interface ForgotPasswordScreenProps {
  userType?: UserRole;
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

/* ============================================================================
   1. DONOR FORGOT PASSWORD SCREEN (Phone or Email)
   ============================================================================ */
export function DonorForgotPasswordScreen({
  onSuccess,
  onBackToLogin,
}: RoleForgotPasswordProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<DonorResetMethod>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hideNewPassword, setHideNewPassword] = useState(true);
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true);

  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const activeValue = method === 'phone' ? phone.trim() : email.trim();

  const handleSendDonorOtp = async () => {
    if (!activeValue) {
      Alert.alert(
        'Required',
        method === 'phone'
          ? 'Please enter your registered donor phone number.'
          : 'Please enter your registered donor email address.',
      );
      return;
    }

    try {
      setLoading(true);
      const res = await forgotPassword({
        userType: 'donor',
        value: activeValue,
      });
      setDevOtpHint(res?.devOtp ? String(res.devOtp) : null);
      setOtp('');
      setResendTimer(60);
      setStep(2);
    } catch (err: any) {
      Alert.alert(
        'Verification Failed',
        err.message || 'Could not find a donor account with those details.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetDonorPassword = async () => {
    if (!otp.trim() || otp.trim().length < 4) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert(
        'Weak Password',
        'New password must be at least 6 characters long.',
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirm password do not match.');
      return;
    }

    try {
      setLoading(true);
      await resetPassword({
        userType: 'donor',
        value: activeValue,
        otp: otp.trim(),
        newPassword,
      });
      Alert.alert(
        'Password Reset Successful',
        'Your Blood Donor password has been updated. Please log in.',
        [
          {
            text: 'Go to Login',
            onPress: () => onSuccess?.() ?? onBackToLogin?.(),
          },
        ],
      );
    } catch (err: any) {
      Alert.alert(
        'Reset Failed',
        err.message || 'Invalid or expired verification code.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content"  />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Red Top Header */}
          <View className="bg-[#B5122B] pt-6 pb-24 items-center">
            <SafeAreaView edges={['top']} className="items-center px-6 pt-4">
              <View className="relative mb-5">
                <View className="w-24 h-24 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center shadow-lg p-3">
                  <Image
                    source={require('../assets/lion-logo.png')}
                    className="w-24 h-24"
                    resizeMode="contain"
                  />
                </View>
              </View>

              <Text className="text-xs font-extrabold tracking-widest text-[#FACC15] mb-1">
                BLOOD DONOR ACCOUNT
              </Text>
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                {step === 1 ? 'Forgot Password' : 'Verify & Reset'}
              </Text>
              <Text className="text-sm text-white/85 mt-1.5 text-center">
                {step === 1
                  ? 'Reset your Blood Donor account password'
                  : `Enter the 6-digit code sent to ${activeValue}`}
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating White Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {step === 1 ? (
              <>
                <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
                  <Text className="text-sm font-medium text-[#991B1B] leading-5">
                    Choose how you&apos;d like to receive your password reset
                    verification code.
                  </Text>
                </View>

                {/* Method Toggle: Phone / Email */}
                <View className="flex-row bg-slate-100 p-1 rounded-2xl mb-5">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setMethod('phone')}
                    className={`flex-1 py-3 rounded-xl items-center justify-center ${
                      method === 'phone' ? 'bg-white' : 'bg-transparent'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        method === 'phone' ? 'text-[#C81935]' : 'text-slate-500'
                      }`}
                    >
                      Phone Number
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setMethod('email')}
                    className={`flex-1 py-3 rounded-xl items-center justify-center ${
                      method === 'email' ? 'bg-white' : 'bg-transparent'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        method === 'email' ? 'text-[#C81935]' : 'text-slate-500'
                      }`}
                    >
                      Email Address
                    </Text>
                  </TouchableOpacity>
                </View>

                {method === 'phone' ? (
                  <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-800 mb-1.5">
                      Phone Number
                    </Text>
                    <TextInput
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                      placeholder="+91 9876 543 210"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      value={phone}
                      onChangeText={setPhone}
                    />
                  </View>
                ) : (
                  <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-800 mb-1.5">
                      Email Address
                    </Text>
                    <TextInput
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                      placeholder="donor@example.com"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>
                )}

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={loading}
                  onPress={handleSendDonorOtp}
                  className={`w-full py-4 rounded-2xl items-center justify-center shadow-sm ${
                    loading ? 'bg-slate-400' : 'bg-[#C81935]'
                  }`}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold">
                      Send Reset Code
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                {devOtpHint && (
                  <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 flex-row items-center justify-between">
                    <Text className="text-xs font-bold text-[#991B1B]">
                      Verification OTP: {devOtpHint}
                    </Text>
                    <TouchableOpacity onPress={() => setOtp(devOtpHint)}>
                      <Text className="text-xs font-extrabold text-[#C81935]">
                        Auto-Fill
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* OTP Input */}
                <View className="mb-4">
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="text-sm font-bold text-slate-800">
                      6-Digit Verification Code *
                    </Text>
                    <TouchableOpacity
                      disabled={resendTimer > 0 || loading}
                      onPress={handleSendDonorOtp}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          resendTimer > 0 ? 'text-slate-400' : 'text-[#C81935]'
                        }`}
                      >
                        {resendTimer > 0
                          ? `Resend in ${resendTimer}s`
                          : 'Resend Code'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base font-bold tracking-widest text-slate-900"
                    placeholder="000000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onChangeText={setOtp}
                  />
                </View>

                {/* New Password with Eye Symbol */}
                <View className="mb-4">
                  <Text className="text-sm font-bold text-slate-800 mb-1.5">
                    New Password *
                  </Text>
                  <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
                    <TextInput
                      className="flex-1 py-3.5 text-base text-slate-900"
                      placeholder="Min. 6 characters"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={hideNewPassword}
                      autoCapitalize="none"
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setHideNewPassword(prev => !prev)}
                      className="pl-3 py-2"
                    >
                      <Text className="text-lg">
                        {hideNewPassword ? '👁️' : '🙈'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm New Password with Eye Symbol */}
                <View className="mb-6">
                  <Text className="text-sm font-bold text-slate-800 mb-1.5">
                    Confirm New Password *
                  </Text>
                  <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
                    <TextInput
                      className="flex-1 py-3.5 text-base text-slate-900"
                      placeholder="Repeat new password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={hideConfirmPassword}
                      autoCapitalize="none"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setHideConfirmPassword(prev => !prev)}
                      className="pl-3 py-2"
                    >
                      <Text className="text-lg">
                        {hideConfirmPassword ? '👁️' : '🙈'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={loading}
                  onPress={handleResetDonorPassword}
                  className={`w-full py-4 rounded-2xl items-center justify-center shadow-sm ${
                    loading ? 'bg-slate-400' : 'bg-[#C81935]'
                  }`}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold">
                      Reset Password
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setStep(1)}
                  className="mt-4 py-1 items-center"
                >
                  <Text className="text-xs font-bold text-slate-500">
                    Change Phone / Email
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* Back to Donor Login */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Remember your password?{' '}
              </Text>
              <TouchableOpacity activeOpacity={0.7} onPress={onBackToLogin}>
                <Text className="text-sm font-bold text-[#C81935]">
                  Back to Login
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ============================================================================
   2. ADMIN FORGOT PASSWORD SCREEN (Same Crimson/Gold Color Format & Style)
   ============================================================================ */
export function AdminForgotPasswordScreen({
  onSuccess,
  onBackToLogin,
}: RoleForgotPasswordProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<AdminResetMethod>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');

  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hideNewPassword, setHideNewPassword] = useState(true);
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true);

  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const activeValue =
    method === 'email'
      ? email.trim()
      : method === 'phone'
        ? phone.trim()
        : username.trim();

  const handleSendAdminOtp = async () => {
    if (!activeValue) {
      Alert.alert(
        'Required',
        method === 'email'
          ? 'Please enter your registered admin email address.'
          : method === 'phone'
            ? 'Please enter your registered admin phone number.'
            : 'Please enter your admin username.',
      );
      return;
    }

    try {
      setLoading(true);
      const res = await forgotPassword({
        userType: 'admin',
        value: activeValue,
      });
      setDevOtpHint(res?.devOtp ? String(res.devOtp) : null);
      setOtp('');
      setResendTimer(60);
      setStep(2);
    } catch (err: any) {
      Alert.alert(
        'Admin Account Not Found',
        err.message || 'No admin account matches these credentials.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetAdminPassword = async () => {
    if (!otp.trim() || otp.trim().length < 4) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert(
        'Weak Password',
        'Admin password must be at least 6 characters long.',
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirm password do not match.');
      return;
    }

    try {
      setLoading(true);
      await resetPassword({
        userType: 'admin',
        value: activeValue,
        otp: otp.trim(),
        newPassword,
      });
      Alert.alert(
        'Admin Password Updated',
        'Your Admin Portal password has been reset. Please log in.',
        [
          {
            text: 'Go to Login',
            onPress: () => onSuccess?.() ?? onBackToLogin?.(),
          },
        ],
      );
    } catch (err: any) {
      Alert.alert(
        'Reset Failed',
        err.message || 'Invalid or expired verification code.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Red Top Header (Same Color Format & Style as Donor) */}
          <View className="bg-[#B5122B] pt-6 pb-24 items-center">
            <SafeAreaView edges={['top']} className="items-center px-6 pt-4">
              <View className="relative mb-5">
                <View className="w-24 h-24 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center shadow-lg p-3">
                  <Image
                    source={require('../assets/lion-logo.png')}
                    className="w-24 h-24"
                    resizeMode="contain"
                  />
                </View>
              </View>

              <Text className="text-xs font-extrabold tracking-widest text-[#FACC15] mb-1">
                LIONS INTERNATIONAL · ADMIN
              </Text>
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                {step === 1 ? 'Forgot Password' : 'Verify & Reset'}
              </Text>
              <Text className="text-sm text-white/85 mt-1.5 text-center">
                {step === 1
                  ? 'Reset your Admin Portal password'
                  : `Enter the 6-digit code sent to ${activeValue}`}
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating White Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {step === 1 ? (
              <>
                <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
                  <Text className="text-sm font-medium text-[#991B1B] leading-5">
                    Choose how you&apos;d like to receive your admin password
                    reset verification code.
                  </Text>
                </View>

                {/* Method Toggle: Email / Phone / Username */}
                <View className="flex-row bg-slate-100 p-1 rounded-2xl mb-5">
                  {(
                    [
                      { key: 'email', label: 'Email' },
                      { key: 'phone', label: 'Phone' },
                      { key: 'username', label: 'Username' },
                    ] as const
                  ).map(tab => (
                    <TouchableOpacity
                      key={tab.key}
                      activeOpacity={0.8}
                      onPress={() => setMethod(tab.key)}
                      className={`flex-1 py-3 rounded-xl items-center justify-center ${
                        method === tab.key ? 'bg-white' : 'bg-transparent'
                      }`}
                    >
                      <Text
                        className={`text-sm font-bold ${
                          method === tab.key
                            ? 'text-[#C81935]'
                            : 'text-slate-500'
                        }`}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {method === 'email' && (
                  <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-800 mb-1.5">
                      Email Address
                    </Text>
                    <TextInput
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                      placeholder="admin@lionsclub.org"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>
                )}

                {method === 'phone' && (
                  <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-800 mb-1.5">
                      Phone Number
                    </Text>
                    <TextInput
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                      placeholder="+91 9876 543 210"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      value={phone}
                      onChangeText={setPhone}
                    />
                  </View>
                )}

                {method === 'username' && (
                  <View className="mb-6">
                    <Text className="text-sm font-bold text-slate-800 mb-1.5">
                      Admin Username
                    </Text>
                    <TextInput
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                      placeholder="Enter admin username"
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={username}
                      onChangeText={setUsername}
                    />
                  </View>
                )}

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={loading}
                  onPress={handleSendAdminOtp}
                  className={`w-full py-4 rounded-2xl items-center justify-center shadow-sm ${
                    loading ? 'bg-slate-400' : 'bg-[#C81935]'
                  }`}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold">
                      Send Reset Code
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                {devOtpHint && (
                  <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 flex-row items-center justify-between">
                    <Text className="text-xs font-bold text-[#991B1B]">
                      Verification OTP: {devOtpHint}
                    </Text>
                    <TouchableOpacity onPress={() => setOtp(devOtpHint)}>
                      <Text className="text-xs font-extrabold text-[#C81935]">
                        Auto-Fill
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* OTP Input */}
                <View className="mb-4">
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="text-sm font-bold text-slate-800">
                      6-Digit Verification Code *
                    </Text>
                    <TouchableOpacity
                      disabled={resendTimer > 0 || loading}
                      onPress={handleSendAdminOtp}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          resendTimer > 0 ? 'text-slate-400' : 'text-[#C81935]'
                        }`}
                      >
                        {resendTimer > 0
                          ? `Resend in ${resendTimer}s`
                          : 'Resend Code'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base font-bold tracking-widest text-slate-900"
                    placeholder="000000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onChangeText={setOtp}
                  />
                </View>

                {/* New Password with Eye Symbol */}
                <View className="mb-4">
                  <Text className="text-sm font-bold text-slate-800 mb-1.5">
                    New Password *
                  </Text>
                  <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
                    <TextInput
                      className="flex-1 py-3.5 text-base text-slate-900"
                      placeholder="Min. 6 characters"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={hideNewPassword}
                      autoCapitalize="none"
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setHideNewPassword(prev => !prev)}
                      className="pl-3 py-2"
                    >
                      <Text className="text-lg">
                        {hideNewPassword ? '👁️' : '🙈'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm New Password with Eye Symbol */}
                <View className="mb-6">
                  <Text className="text-sm font-bold text-slate-800 mb-1.5">
                    Confirm New Password *
                  </Text>
                  <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
                    <TextInput
                      className="flex-1 py-3.5 text-base text-slate-900"
                      placeholder="Repeat new password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={hideConfirmPassword}
                      autoCapitalize="none"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setHideConfirmPassword(prev => !prev)}
                      className="pl-3 py-2"
                    >
                      <Text className="text-lg">
                        {hideConfirmPassword ? '👁️' : '🙈'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={loading}
                  onPress={handleResetAdminPassword}
                  className={`w-full py-4 rounded-2xl items-center justify-center shadow-sm ${
                    loading ? 'bg-slate-400' : 'bg-[#C81935]'
                  }`}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold">
                      Reset Password
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setStep(1)}
                  className="mt-4 py-1 items-center"
                >
                  <Text className="text-xs font-bold text-slate-500">
                    Change Email / Phone / Username
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* Back to Admin Login */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Remember your password?{' '}
              </Text>
              <TouchableOpacity activeOpacity={0.7} onPress={onBackToLogin}>
                <Text className="text-sm font-bold text-[#C81935]">
                  Back to Login
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ============================================================================
   DEFAULT EXPORT
   ============================================================================ */
export default function ForgotPasswordScreen({
  userType = 'donor',
  onSuccess,
  onBackToLogin,
}: ForgotPasswordScreenProps) {
  if (userType === 'admin') {
    return (
      <AdminForgotPasswordScreen
        onSuccess={onSuccess}
        onBackToLogin={onBackToLogin}
      />
    );
  }

  return (
    <DonorForgotPasswordScreen
      onSuccess={onSuccess}
      onBackToLogin={onBackToLogin}
    />
  );
}