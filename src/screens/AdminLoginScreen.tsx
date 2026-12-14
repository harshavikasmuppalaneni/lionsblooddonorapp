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

interface AdminLoginScreenProps {
  onAdminLogin?: (data: { username: string; password: string }) => void;
  onForgotPassword?: () => void;
  onNavigateAdminRegister?: () => void;
  onNavigateDonorLogin?: () => void;
}

export default function AdminLoginScreen({
  onAdminLogin,
  onForgotPassword,
  onNavigateAdminRegister,
  onNavigateDonorLogin,
}: AdminLoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    onAdminLogin?.({ username, password });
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
          {/* Red Top Header */}
          <View className="bg-[#B5122B] pt-6 pb-24 items-center">
            <SafeAreaView edges={['top']} className="items-center px-6 pt-4">
              {/* Circular Gold-Bordered Logo with "L" Badge */}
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
                Admin Login
              </Text>
              <Text className="text-sm text-white/85 mt-1.5">
                Lions International— Authorized Personnel Only
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating White Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {/* Restricted Access Notice */}
            <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
              <Text className="text-sm font-medium text-[#991B1B] leading-5">
                This portal is restricted to authorized administrators only.
              </Text>
            </View>

            <FormField
              label="Username"
              placeholder="Enter admin username"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />

            <FormField
              label="Password"
              placeholder="Enter admin password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {/* Forgot Password Link */}
            <View className="items-end -mt-1 mb-5">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onForgotPassword}
              >
                <Text className="text-sm font-semibold text-[#C81935]">
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleLogin}
              className="w-full bg-[#C81935] py-4 rounded-2xl items-center justify-center shadow-sm"
            >
              <Text className="text-white text-base font-bold">
                Admin login
              </Text>
            </TouchableOpacity>

            {/* Register Admin Link */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Need an admin account?{' '}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onNavigateAdminRegister}
              >
                <Text className="text-sm font-bold text-[#C81935]">
                  Register Admin
                </Text>
              </TouchableOpacity>
            </View>

            {/* Donor Login Link */}
            <View className="flex-row items-center justify-center mt-3">
              <Text className="text-sm text-slate-500">Not an admin? </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onNavigateDonorLogin}
              >
                <Text className="text-sm font-bold text-[#C81935]">
                  Donor Login
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

interface FormFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

function FormField({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}: FormFieldProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-bold text-slate-800 mb-1.5">{label}</Text>
      <TextInput
        className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 text-base text-slate-900"
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}