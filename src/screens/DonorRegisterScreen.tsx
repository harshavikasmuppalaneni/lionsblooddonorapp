import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowDown,
  ArrowUp,
  Cake,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from 'lucide-react-native';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] as const;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 50 }, (_, i) => CURRENT_YEAR - i);

interface CalendarCell {
  key: string;
  day: number;
  month: number;
  year: number;
  inCurrentMonth: boolean;
  isoDate: string;
}

function toIsoDate(year: number, monthIndex0: number, day: number): string {
  const d = new Date(year, monthIndex0, day);
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function buildCalendarGrid(year: number, monthIndex0: number): CalendarCell[] {
  const firstWeekday = new Date(year, monthIndex0, 1).getDay();
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex0, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = firstWeekday - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const prevDate = new Date(year, monthIndex0 - 1, day);
    const y = prevDate.getFullYear();
    const m = prevDate.getMonth();
    const d = prevDate.getDate();
    cells.push({
      key: `prev-${y}-${m}-${d}`,
      day: d,
      month: m,
      year: y,
      inCurrentMonth: false,
      isoDate: toIsoDate(y, m, d),
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      key: `cur-${year}-${monthIndex0}-${day}`,
      day,
      month: monthIndex0,
      year,
      inCurrentMonth: true,
      isoDate: toIsoDate(year, monthIndex0, day),
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    const nextDate = new Date(year, monthIndex0 + 1, nextDay);
    const y = nextDate.getFullYear();
    const m = nextDate.getMonth();
    const d = nextDate.getDate();
    cells.push({
      key: `next-${y}-${m}-${d}`,
      day: d,
      month: m,
      year: y,
      inCurrentMonth: false,
      isoDate: toIsoDate(y, m, d),
    });
    nextDay++;
  }

  return cells;
}

export interface RegisterFormData {
  fullName: string;
  username: string;
  age: string;
  phone: string;
  email: string;
  bloodGroup: string;
  lastDonationDate: string;
  isAvailable: boolean;
  country: string;
  state: string;
  district: string;
  city: string;
  password: string;
  confirmPassword: string;
}

interface RegisterScreenProps {
  onRegister?: (data: RegisterFormData) => void;
  onNavigateLogin?: () => void;
}

export default function RegisterScreen({
  onRegister,
  onNavigateLogin,
}: RegisterScreenProps) {
  const [form, setForm] = useState<RegisterFormData>({
    fullName: '',
    username: '',
    age: '',
    phone: '',
    email: '',
    bloodGroup: '',
    lastDonationDate: '',
    isAvailable: true,
    country: '',
    state: '',
    district: '',
    city: '',
    password: '',
    confirmPassword: '',
  });

  const [ageFocused, setAgeFocused] = useState(false);

  // Calendar Modal State
  const today = new Date();
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [showMonthYearPicker, setShowMonthYearPicker] = useState(false);

  const calendarCells = useMemo(
    () => buildCalendarGrid(calYear, calMonth),
    [calYear, calMonth],
  );

  const calendarRows = useMemo(() => {
    const rows: CalendarCell[][] = [];
    for (let i = 0; i < calendarCells.length; i += 7) {
      rows.push(calendarCells.slice(i, i + 7));
    }
    return rows;
  }, [calendarCells]);

  const updateField = <K extends keyof RegisterFormData>(
    key: K,
    value: RegisterFormData[K],
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleAgeTextChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    if (digitsOnly === '') {
      updateField('age', '');
      return;
    }
    const parsed = parseInt(digitsOnly, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(100, Math.max(1, parsed));
    updateField('age', String(clamped));
  };

  const stepAge = (delta: number) => {
    const current = parseInt(form.age || '0', 10);
    if (!form.age || Number.isNaN(current)) {
      updateField('age', delta >= 0 ? '18' : '1');
      return;
    }
    const next = Math.min(100, Math.max(1, current + delta));
    updateField('age', String(next));
  };

  const openDateModal = () => {
    setShowMonthYearPicker(false);
    if (form.lastDonationDate) {
      const [y, m] = form.lastDonationDate.split('-').map(Number);
      if (y && m) {
        setCalYear(y);
        setCalMonth(m - 1);
        setDateModalVisible(true);
        return;
      }
    }
    const now = new Date();
    setCalYear(now.getFullYear());
    setCalMonth(now.getMonth());
    setDateModalVisible(true);
  };

  const stepMonth = (delta: number) => {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  };

  const handleSelectCalendarDay = (cell: CalendarCell) => {
    updateField('lastDonationDate', cell.isoDate);
    setCalYear(cell.year);
    setCalMonth(cell.month);
    setDateModalVisible(false);
  };

  const handleClearDate = () => {
    updateField('lastDonationDate', '');
    setDateModalVisible(false);
  };

  const handleSelectToday = () => {
    const now = new Date();
    const iso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    updateField('lastDonationDate', iso);
    setCalYear(now.getFullYear());
    setCalMonth(now.getMonth());
    setDateModalVisible(false);
  };

  const formatDisplayDate = (isoDate: string) => {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-');
    if (!y || !m || !d) return isoDate;
    return `${d}/${m}/${y}`;
  };

  const handleRegister = () => {
    onRegister?.(form);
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
              <View className="relative mb-5">
                <View className="w-24 h-24 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center shadow-lg p-3">
                  <Image
                    source={require('../assets/lion-logo.png')}
                    className="w-24 h-24"
                    resizeMode="contain"
                  />
                </View>
              </View>

              <Text className="text-2xl font-extrabold text-white tracking-tight">
                Register As Blood Donor
              </Text>
              <Text className="text-sm text-white/85 mt-1.5">
                Join thousands of life-savers
              </Text>
            </SafeAreaView>
          </View>

          {/* Floating Registration Card */}
          <View className="mx-5 -mt-14 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {/* PERSONAL INFORMATION */}
            <SectionDivider title="PERSONAL INFORMATION" first />

            <FormField
              label="Full Name *"
              placeholder="Your full name"
              value={form.fullName}
              onChangeText={v => updateField('fullName', v)}
            />

            {/* Age Input with Cake Icon + Up/Down Stepper */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-slate-800 mb-1.5">
                Age *
              </Text>
              <View
                className={`rounded-xl p-[2px] ${
                  ageFocused ? 'bg-[#C81935]/20' : 'bg-transparent'
                }`}
              >
                <View
                  className={`bg-white rounded-xl px-3.5 py-2.5 flex-row items-center justify-between border ${
                    ageFocused ? 'border-[#C81935]' : 'border-slate-200'
                  }`}
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="mr-2.5">
                      <Cake size={18} color="#C81935" />
                    </View>
                    <TextInput
                      className="flex-1 text-base font-medium text-slate-900 p-0"
                      placeholder="18"
                      placeholderTextColor="#94A3B8"
                      value={form.age}
                      onFocus={() => setAgeFocused(true)}
                      onBlur={() => setAgeFocused(false)}
                      onChangeText={handleAgeTextChange}
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                  </View>

                  {ageFocused && (
                    <View className="bg-slate-100 rounded-md overflow-hidden border border-slate-300">
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => stepAge(1)}
                        className="px-2 py-0.5 items-center justify-center border-b border-slate-300 bg-slate-200/70"
                      >
                        <ChevronUp size={12} color="#1E293B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => stepAge(-1)}
                        className="px-2 py-0.5 items-center justify-center bg-slate-100"
                      >
                        <ChevronDown size={12} color="#1E293B" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <FormField
              label="Phone Number *"
              placeholder="+91 9876 543 210"
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={v => updateField('phone', v)}
            />

            <FormField
              label="Email Address"
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.email}
              onChangeText={v => updateField('email', v)}
            />

            {/* BLOOD INFORMATION */}
            <SectionDivider title="BLOOD INFORMATION" />

            {/* Blood Group Grid */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-slate-800 mb-2">
                Blood Group *
              </Text>
              <View className="flex-row flex-wrap justify-between gap-y-2.5">
                {BLOOD_GROUPS.map(group => {
                  const isSelected = form.bloodGroup === group;
                  return (
                    <TouchableOpacity
                      key={group}
                      activeOpacity={0.8}
                      onPress={() => updateField('bloodGroup', group)}
                      className={`w-[23%] py-3 rounded-xl border items-center justify-center ${
                        isSelected
                          ? 'bg-[#C81935] border-[#C81935]'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-sm font-bold ${
                          isSelected ? 'text-white' : 'text-slate-700'
                        }`}
                      >
                        {group}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Last Donation Date Field */}
            <View className="mb-4">
              <Text className="text-sm font-bold text-slate-800 mb-1.5">
                Last Donation Date
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={openDateModal}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3.5 flex-row items-center justify-between"
              >
                <View className="flex-row items-center">
                  <View className="mr-2.5">
                    <Calendar size={18} color="#C81935" />
                  </View>
                  <Text
                    className={`text-base ${
                      form.lastDonationDate
                        ? 'text-slate-900 font-medium'
                        : 'text-slate-500'
                    }`}
                  >
                    {form.lastDonationDate
                      ? formatDisplayDate(form.lastDonationDate)
                      : 'dd/mm/yyyy'}
                  </Text>
                </View>
                <ChevronDown size={16} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Available to Donate Toggle */}
            <View className="mb-2">
              <Text className="text-sm font-bold text-slate-800 mb-2">
                Available to Donate? *
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => updateField('isAvailable', true)}
                  className={`flex-1 items-center justify-center py-3.5 rounded-xl border ${
                    form.isAvailable
                      ? 'bg-[#C81935] border-[#C81935]'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-base font-bold ${
                      form.isAvailable ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => updateField('isAvailable', false)}
                  className={`flex-1 items-center justify-center py-3.5 rounded-xl border ${
                    !form.isAvailable
                      ? 'bg-[#C81935] border-[#C81935]'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-base font-bold ${
                      !form.isAvailable ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* LOCATION */}
            <SectionDivider title="LOCATION" />

            <FormField
              label="Country *"
              placeholder="e.g. India, USA, UK"
              value={form.country}
              onChangeText={v => updateField('country', v)}
            />

            <FormField
              label="State / Province *"
              placeholder="e.g. Tamil Nadu"
              value={form.state}
              onChangeText={v => updateField('state', v)}
            />

            <FormField
              label="District *"
              placeholder="e.g. Chennai"
              value={form.district}
              onChangeText={v => updateField('district', v)}
            />

            <FormField
              label="City / Town *"
              placeholder="e.g. Anna Nagar"
              value={form.city}
              onChangeText={v => updateField('city', v)}
            />

            {/* ACCOUNT SETUP */}
            <SectionDivider title="ACCOUNT SETUP" />

            <FormField
              label="Username *"
              placeholder="Choose a unique username"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.username}
              onChangeText={v => updateField('username', v)}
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
              placeholder="Repeat your password"
              secureTextEntry
              value={form.confirmPassword}
              onChangeText={v => updateField('confirmPassword', v)}
            />

            {/* Submit Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleRegister}
              className="w-full bg-[#C81935] py-4 rounded-2xl items-center justify-center mt-2 shadow-sm"
            >
              <Text className="text-white text-base font-bold">
                Register as Donor
              </Text>
            </TouchableOpacity>

            {/* Login Link */}
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-sm text-slate-500">
                Already registered?{' '}
              </Text>
              <TouchableOpacity activeOpacity={0.7} onPress={onNavigateLogin}>
                <Text className="text-sm font-bold text-[#C81935]">Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ================= CALENDAR DATE PICKER MODAL ================= */}
      <Modal
        visible={dateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDateModalVisible(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-center px-6"
          onPress={() => setDateModalVisible(false)}
        >
          <Pressable
            className="bg-white rounded-md p-4 shadow-xl border border-slate-200"
            onPress={() => {}}
          >
            {/* Header: Month Year & Up/Down Arrows */}
            <View className="flex-row items-center justify-between mb-3 px-1">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowMonthYearPicker(prev => !prev)}
                className="flex-row items-center py-1"
              >
                <Text className="text-base font-bold text-slate-900 mr-1.5">
                  {MONTH_NAMES[calMonth]} {calYear}
                </Text>
                {showMonthYearPicker ? (
                  <ChevronUp size={16} color="#1E293B" />
                ) : (
                  <ChevronDown size={16} color="#1E293B" />
                )}
              </TouchableOpacity>

              <View className="flex-row items-center gap-4">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => stepMonth(-1)}
                  className="p-1"
                >
                  <ArrowUp size={18} color="#1E293B" />
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => stepMonth(1)}
                  className="p-1"
                >
                  <ArrowDown size={18} color="#1E293B" />
                </TouchableOpacity>
              </View>
            </View>

            {showMonthYearPicker ? (
              <View className="flex-row gap-2 h-64 mb-2">
                <ScrollView
                  className="flex-1 bg-slate-50 rounded-md p-1"
                  showsVerticalScrollIndicator={false}
                >
                  {MONTH_NAMES.map((mName, idx) => (
                    <TouchableOpacity
                      key={mName}
                      onPress={() => {
                        setCalMonth(idx);
                        setShowMonthYearPicker(false);
                      }}
                      className={`py-2 px-2 rounded ${
                        calMonth === idx ? 'bg-[#1A73E8]' : 'bg-transparent'
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          calMonth === idx
                            ? 'text-white font-bold'
                            : 'text-slate-800'
                        }`}
                      >
                        {mName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <ScrollView
                  className="w-24 bg-slate-50 rounded-md p-1"
                  showsVerticalScrollIndicator={false}
                >
                  {YEARS.map(yr => (
                    <TouchableOpacity
                      key={yr}
                      onPress={() => {
                        setCalYear(yr);
                        setShowMonthYearPicker(false);
                      }}
                      className={`py-2 rounded items-center ${
                        calYear === yr ? 'bg-[#1A73E8]' : 'bg-transparent'
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          calYear === yr
                            ? 'text-white font-bold'
                            : 'text-slate-800'
                        }`}
                      >
                        {yr}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <>
                <View className="flex-row justify-between mb-2">
                  {WEEKDAYS.map((dayLabel, idx) => (
                    <View
                      key={`${dayLabel}-${idx}`}
                      className="w-10 items-center"
                    >
                      <Text className="text-xs font-semibold text-slate-800">
                        {dayLabel}
                      </Text>
                    </View>
                  ))}
                </View>

                <View className="gap-1">
                  {calendarRows.map((row, rIdx) => (
                    <View key={rIdx} className="flex-row justify-between">
                      {row.map(cell => {
                        const isSelected =
                          form.lastDonationDate === cell.isoDate;
                        return (
                          <TouchableOpacity
                            key={cell.key}
                            activeOpacity={0.75}
                            onPress={() => handleSelectCalendarDay(cell)}
                            className={`w-10 h-10 rounded-sm items-center justify-center ${
                              isSelected ? 'bg-[#1A73E8]' : 'bg-transparent'
                            }`}
                          >
                            <Text
                              className={`text-sm ${
                                isSelected
                                  ? 'text-white font-bold'
                                  : cell.inCurrentMonth
                                    ? 'text-slate-900 font-medium'
                                    : 'text-slate-400'
                              }`}
                            >
                              {cell.day}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Footer: Clear & Today */}
            <View className="flex-row items-center justify-between mt-3 pt-2 px-1">
              <TouchableOpacity activeOpacity={0.7} onPress={handleClearDate}>
                <Text className="text-sm font-semibold text-[#1A73E8]">
                  Clear
                </Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7} onPress={handleSelectToday}>
                <Text className="text-sm font-semibold text-[#1A73E8]">
                  Today
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/* Section Divider */
function SectionDivider({
  title,
  first = false,
}: {
  title: string;
  first?: boolean;
}) {
  return (
    <View className={`flex-row items-center ${first ? 'mb-4' : 'mt-4 mb-4'}`}>
      <View className="flex-1 h-[1px] bg-slate-200" />
      <Text className="mx-3 text-xs font-extrabold tracking-widest text-[#C81935]">
        {title}
      </Text>
      <View className="flex-1 h-[1px] bg-slate-200" />
    </View>
  );
}

/* Reusable Input Field with Eye Icon Password Toggle */
interface FormFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
}

function FormField({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
}: FormFieldProps) {
  const [isHidden, setIsHidden] = useState(secureTextEntry);

  return (
    <View className="mb-4">
      <Text className="text-sm font-bold text-slate-800 mb-1.5">{label}</Text>
      <View className="flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-xl px-4">
        <TextInput
          className="flex-1 py-3.5 text-base text-slate-900"
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry ? isHidden : false}
          keyboardType={keyboardType}
          autoCapitalize={secureTextEntry ? 'none' : autoCapitalize}
          autoCorrect={secureTextEntry ? false : autoCorrect}
        />
        {secureTextEntry && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsHidden(prev => !prev)}
            className="pl-3 py-2"
          >
            {isHidden ? (
              <Eye size={20} color="#64748B" />
            ) : (
              <EyeOff size={20} color="#64748B" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}