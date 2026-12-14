import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { fetchMyProfile, updateMyProfile } from '../services/api';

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

export interface DonorProfileData {
  fullName: string;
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
}

interface DonorProfileScreenProps {
  onLogout?: () => void;
  onBack?: () => void;
}

export default function DonorProfileScreen({
  onLogout,
  onBack,
}: DonorProfileScreenProps) {
  const [form, setForm] = useState<DonorProfileData>({
    fullName: '',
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
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyProfile();
      setForm({
        fullName: data.fullName || '',
        age: data.age ? String(data.age) : '',
        phone: data.phone || '',
        email: data.email || '',
        bloodGroup: data.bloodGroup || '',
        lastDonationDate: data.lastDonationDate || '',
        isAvailable: Boolean(data.isAvailable),
        country: data.country || '',
        state: data.state || '',
        district: data.district || '',
        city: data.city || '',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateField = <K extends keyof DonorProfileData>(
    key: K,
    value: DonorProfileData[K],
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

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.phone.trim() || !form.bloodGroup) {
      Alert.alert(
        'Missing Fields',
        'Full name, phone number, and blood group are required.',
      );
      return;
    }

    try {
      setSaving(true);
      await updateMyProfile({
        ...form,
        age: Number(form.age) || 18,
      });
      Alert.alert('Profile Updated', 'Your donor profile has been saved.');
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not save changes');
    } finally {
      setSaving(false);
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
          {/* Red Top Header */}
          <View className="bg-[#B5122B] pb-20">
            <SafeAreaView edges={['top']} className="px-5 pt-3">
              {/* Top Row: Back & Logout */}
              <View className="flex-row items-center justify-between mb-4">
                {onBack ? (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onBack}
                    className="w-10 h-10 rounded-full bg-white/15 items-center justify-center"
                  >
                    <Text className="text-white text-xl font-bold leading-6">
                      ‹
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View />
                )}

                {onLogout && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onLogout}
                    className="flex-row items-center bg-white/15 border border-white/20 px-4 py-2 rounded-xl"
                  >
                    <Text className="text-sm mr-1.5">🔒</Text>
                    <Text className="text-white text-xs font-bold">Logout</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Center Blood Badge & Name */}
              <View className="items-center">
                <View className="w-20 h-20 rounded-3xl bg-white/15 border-2 border-white/30 items-center justify-center mb-3">
                  <Text className="text-2xl font-extrabold text-white">
                    {form.bloodGroup || '🩸'}
                  </Text>
                </View>

                <Text className="text-2xl font-extrabold text-white tracking-tight">
                  {form.fullName || 'My Profile'}
                </Text>

                <View
                  className={`mt-2.5 px-4 py-1 rounded-full ${
                    form.isAvailable ? 'bg-[#22C55E]' : 'bg-slate-500'
                  }`}
                >
                  <Text className="text-white text-xs font-extrabold">
                    {form.isAvailable
                      ? '✅ Available to Donate'
                      : '⏸️ Currently Unavailable'}
                  </Text>
                </View>
              </View>
            </SafeAreaView>
          </View>

          {/* Main Card */}
          <View className="mx-5 -mt-12 bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            {loading ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color="#C81935" />
                <Text className="text-sm text-slate-500 mt-3">
                  Loading profile...
                </Text>
              </View>
            ) : error ? (
              <View className="py-8 items-center">
                <Text className="text-sm font-bold text-red-600 text-center">
                  {error}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={loadProfile}
                  className="mt-4 bg-[#C81935] px-5 py-2.5 rounded-xl"
                >
                  <Text className="text-white text-xs font-bold">Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {/* PERSONAL INFORMATION */}
                <SectionDivider title="PERSONAL INFORMATION" first />

                <FormField
                  label="Full Name *"
                  placeholder="Your full name"
                  value={form.fullName}
                  onChangeText={v => updateField('fullName', v)}
                />

                {/* Age Input with Cake Icon + Up/Down Stepper (visible only when focused) */}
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
                        <Text className="text-lg mr-2.5">🎂</Text>
                        <TextInput
                          className="flex-1 text-base font-medium text-slate-900 p-0"
                          placeholder="1"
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
                            className="px-2.5 py-1 items-center justify-center border-b border-slate-300 bg-slate-200/70"
                          >
                            <Text className="text-[9px] font-bold text-slate-800 leading-3">
                              ▲
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => stepAge(-1)}
                            className="px-2.5 py-1 items-center justify-center bg-slate-100"
                          >
                            <Text className="text-[9px] font-bold text-slate-800 leading-3">
                              ▼
                            </Text>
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
                  value={form.email}
                  onChangeText={v => updateField('email', v)}
                />

                {/* BLOOD INFORMATION */}
                <SectionDivider title="BLOOD INFORMATION" />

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

                {/* Last Donation Date */}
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
                      <Text className="text-base mr-2.5">📅</Text>
                      <Text
                        className={`text-base ${
                          form.lastDonationDate
                            ? 'text-slate-900 font-medium'
                            : 'text-slate-800'
                        }`}
                      >
                        {form.lastDonationDate
                          ? formatDisplayDate(form.lastDonationDate)
                          : 'dd/mm/yyyy'}
                      </Text>
                    </View>
                    <Text className="text-base text-slate-700">🗓️</Text>
                  </TouchableOpacity>
                </View>

                {/* Availability Toggle */}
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
                  placeholder="e.g. India"
                  value={form.country}
                  onChangeText={v => updateField('country', v)}
                />

                <FormField
                  label="State / Province *"
                  placeholder="e.g. Telangana"
                  value={form.state}
                  onChangeText={v => updateField('state', v)}
                />

                <FormField
                  label="District *"
                  placeholder="e.g. Hyderabad"
                  value={form.district}
                  onChangeText={v => updateField('district', v)}
                />

                <FormField
                  label="City / Town *"
                  placeholder="e.g. Madhapur"
                  value={form.city}
                  onChangeText={v => updateField('city', v)}
                />

                {/* Save Changes Button */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={saving}
                  onPress={handleSave}
                  className={`w-full py-4 rounded-2xl items-center justify-center mt-2 shadow-sm ${
                    saving ? 'bg-slate-400' : 'bg-[#C81935]'
                  }`}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold">
                      Save Changes
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            )}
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
            {/* Header: Month Year ▾ and ↑ ↓ Arrows */}
            <View className="flex-row items-center justify-between mb-3 px-1">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowMonthYearPicker(prev => !prev)}
                className="flex-row items-center py-1"
              >
                <Text className="text-base font-bold text-slate-900 mr-1.5">
                  {MONTH_NAMES[calMonth]} {calYear}
                </Text>
                <Text className="text-xs text-slate-800">
                  {showMonthYearPicker ? '▴' : '▾'}
                </Text>
              </TouchableOpacity>

              <View className="flex-row items-center gap-4">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => stepMonth(-1)}
                  className="p-1"
                >
                  <Text className="text-lg text-slate-800">↑</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => stepMonth(1)}
                  className="p-1"
                >
                  <Text className="text-lg text-slate-800">↓</Text>
                </TouchableOpacity>
              </View>
            </View>

            {showMonthYearPicker ? (
              /* Quick Month & Year Selector */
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
                {/* Weekday Column Headers */}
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

                {/* 6x7 Calendar Grid */}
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

interface FormFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

function FormField({
  label,
  placeholder,
  value,
  onChangeText,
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
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}