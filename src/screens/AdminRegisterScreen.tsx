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

export interface AdminRegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AdminRegisterScreenProps {
  onAdminRegister?: (data: AdminRegisterFormData) => void;
  onNavigateAdminLogin?: () => void;
}

export default function AdminRegisterScreen({
  onAdminRegister,
  onNavigateAdminLogin,
}: AdminRegisterScreenProps) {
  const [form, setForm] = useState<AdminRegisterFormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const updateField = <K extends keyof AdminRegisterFormData>(
    key: K,
    value: AdminRegisterFormData[K],
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleRegister = () => {
    onAdminRegister?.(form);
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
                    className="w-16 h-16"
                    resizeMode="contain"
                  />
                </View>

                {/* <View className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#FACC15] border-2 border-white items-center justify-center shadow">
                  <Text className="text-xs font-extrabold text-[#991B1B]">
                    L
                  </Text>
                </View> */}
              </View>

              {/* Title & Subtitle */}
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                Register Admin
              </Text>
              <Text className="text-sm text-white/85 mt-1.5">
                Lions Club — Authorized Personnel Only
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating White Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {/* Warning Notice */}
            <View className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5">
              <Text className="text-sm font-medium text-amber-800 leading-5">
                Register a new administrator account. Admins can view all donor
                contact details.
              </Text>
            </View>

            <FormField
              label="Username *"
              placeholder="Choose a username"
              autoCapitalize="none"
              value={form.username}
              onChangeText={v => updateField('username', v)}
            />

            <FormField
              label="Email *"
              placeholder="admin@lionsclub.org"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={v => updateField('email', v)}
            />

            <FormField
              label="Password *"
              placeholder="Min. 6 characters"
              secureTextEntry
              value={form.password}
              onChangeText={v => updateField('password', v)}
            />

            <FormField
              label="Confirm Password *"
              placeholder="Repeat password"
              secureTextEntry
              value={form.confirmPassword}
              onChangeText={v => updateField('confirmPassword', v)}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleRegister}
              className="w-full bg-[#C81935] py-4 rounded-2xl items-center justify-center mt-2 shadow-sm"
            >
              <Text className="text-white text-base font-bold">
                Create Admin Account
              </Text>
            </TouchableOpacity>

            {/* Back to Admin Login Link */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Already an admin?{' '}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onNavigateAdminLogin}
              >
                <Text className="text-sm font-bold text-[#C81935]">
                  Admin Login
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