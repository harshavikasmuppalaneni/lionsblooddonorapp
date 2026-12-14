import React, { useState } from 'react';
import {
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
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';

interface LoginScreenProps {
  onLogin?: (data: { phone: string; email?: string; password: string }) => void;
  onForgotPassword?: () => void;
  onNavigateRegister?: () => void;
  onNavigateAdmin?: () => void;
  onBackToWelcome?: () => void;
}

export default function LoginScreen({
  onLogin,
  onForgotPassword,
  onNavigateRegister,
  onBackToWelcome,
}: LoginScreenProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);

  const handleLogin = () => {
    const trimmed = identifier.trim();
    onLogin?.({ phone: trimmed, email: trimmed, password });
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
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Red Top Header */}
          <View className="bg-[#B5122B] pt-6 pb-24 items-center">
            <SafeAreaView edges={['top']} className="items-center px-6 pt-4">
              {/* Circular Gold-Bordered Logo */}
              <View className="relative mb-5">
                <View className="w-24 h-24 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center shadow-lg p-3">
                  <Image
                    source={require('../assets/lion-logo.png')}
                    className="w-24 h-24"
                    resizeMode="contain"
                  />
                </View>
              </View>

              {/* Title & Subtitle */}
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                Blood Donor Login
              </Text>
              <Text className="text-sm text-white/85 mt-1.5">
                Welcome back, hero
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating Login Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {/* Email or Phone Number */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-slate-800 mb-1.5">
                Email or Phone Number
              </Text>
              <TextInput
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
                placeholder="your@email.com or +91 9876 543 210"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={identifier}
                onChangeText={setIdentifier}
              />
            </View>

            {/* Password with Eye Icon Toggle */}
            <View className="mb-3">
              <Text className="text-sm font-bold text-slate-800 mb-1.5">
                Password
              </Text>
              <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
                <TextInput
                  className="flex-1 py-3.5 text-base text-slate-900"
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={isPasswordHidden}
                  autoCapitalize="none"
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsPasswordHidden(prev => !prev)}
                  className="pl-3 py-2"
                >
                  {isPasswordHidden ? (
                    <Eye size={20} color="#64748B" />
                  ) : (
                    <EyeOff size={20} color="#64748B" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password Link */}
            <View className="items-end mb-5">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onForgotPassword}
              >
                <Text className="text-sm font-semibold text-[#C81935]">
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleLogin}
              className="w-full bg-[#C81935] py-4 rounded-2xl items-center justify-center shadow-sm"
            >
              <Text className="text-white text-base font-bold">Login</Text>
            </TouchableOpacity>

            {/* Register Link */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Don&apos;t have an account?{' '}
              </Text>
              <TouchableOpacity activeOpacity={0.7} onPress={onNavigateRegister}>
                <Text className="text-sm font-bold text-[#C81935]">
                  Register now
                </Text>
              </TouchableOpacity>
            </View>

            {/* Back to Welcome Screen */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBackToWelcome}
              className="mt-5 py-2 flex-row items-center justify-center"
            >
              <ArrowLeft size={16} color="#64748B" />
              <Text className="text-sm font-semibold text-slate-500 ml-1.5">
                Back to Welcome Screen
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}