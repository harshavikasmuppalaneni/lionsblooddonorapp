import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Building2,
  Cake,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Droplet,
  Globe,
  Mail,
  Map,
  MapPin,
  MessageSquare,
  PauseCircle,
  Phone,
} from 'lucide-react-native';
import { fetchDonors } from '../services/api';

interface Donor {
  id: string | number;
  name: string;
  bloodGroup: string;
  phone: string;
  email?: string | null;
  country: string;
  state: string;
  district: string;
  city: string;
  age: number;
  lastDonationDate?: string | null;
  available: boolean;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const LAST_DONATION_OPTIONS = [
  'All',
  '6+ months (Eligible)',
  '3-6 months',
  'Within 3 months',
];

const AVAILABILITY_OPTIONS = ['All Availabilities', 'Available', 'Unavailable'];

type FilterKey =
  | 'country'
  | 'state'
  | 'district'
  | 'city'
  | 'lastDonation'
  | 'availability';

function getMonthsSinceDonation(dateStr?: string | null): number {
  if (!dateStr) {
    return Infinity; // Never donated -> eligible
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return Infinity;
  }
  const now = new Date();
  return (
    (now.getFullYear() - parsed.getFullYear()) * 12 +
    (now.getMonth() - parsed.getMonth())
  );
}

export default function FindDonorsScreen() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string | null>(
    null,
  );
  const [country, setCountry] = useState('All Countries');
  const [stateVal, setStateVal] = useState('All States');
  const [district, setDistrict] = useState('All Districts');
  const [city, setCity] = useState('All Cities');
  const [lastDonation, setLastDonation] = useState('6+ months (Eligible)');
  const [availability, setAvailability] = useState('All Availabilities');
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);

  const [activePicker, setActivePicker] = useState<{
    key: FilterKey;
    title: string;
    options: string[];
    selected: string;
  } | null>(null);

  const handleCallDonor = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleMessageDonor = (donor: Donor) => {
    const separator = Platform.OS === 'ios' ? '&' : '?';
    const message = encodeURIComponent(
      `Hi ${donor.name}, I found your profile on the Lions Blood Donor App. We urgently need ${donor.bloodGroup} blood. Are you available to donate?`,
    );
    Linking.openURL(`sms:${donor.phone}${separator}body=${message}`);
  };

  const loadDonors = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const data = await fetchDonors();
      setDonors(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load donors');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDonors();
  }, [loadDonors]);

  const countryOptions = useMemo(
    () => ['All Countries', ...Array.from(new Set(donors.map(d => d.country)))],
    [donors],
  );

  const stateOptions = useMemo(() => {
    const base =
      country === 'All Countries'
        ? donors
        : donors.filter(d => d.country === country);
    return ['All States', ...Array.from(new Set(base.map(d => d.state)))];
  }, [donors, country]);

  const districtOptions = useMemo(() => {
    const base = donors.filter(
      d =>
        (country === 'All Countries' || d.country === country) &&
        (stateVal === 'All States' || d.state === stateVal),
    );
    return ['All Districts', ...Array.from(new Set(base.map(d => d.district)))];
  }, [donors, country, stateVal]);

  const cityOptions = useMemo(() => {
    const base = donors.filter(
      d =>
        (country === 'All Countries' || d.country === country) &&
        (stateVal === 'All States' || d.state === stateVal) &&
        (district === 'All Districts' || d.district === district),
    );
    return ['All Cities', ...Array.from(new Set(base.map(d => d.city)))];
  }, [donors, country, stateVal, district]);

  const filteredDonors = useMemo(() => {
    return donors.filter(donor => {
      const monthsSince = getMonthsSinceDonation(donor.lastDonationDate);

      if (selectedBloodGroup && donor.bloodGroup !== selectedBloodGroup) {
        return false;
      }
      if (country !== 'All Countries' && donor.country !== country) {
        return false;
      }
      if (stateVal !== 'All States' && donor.state !== stateVal) {
        return false;
      }
      if (district !== 'All Districts' && donor.district !== district) {
        return false;
      }
      if (city !== 'All Cities' && donor.city !== city) {
        return false;
      }
      if (lastDonation === '6+ months (Eligible)' && monthsSince < 6) {
        return false;
      }
      if (
        lastDonation === '3-6 months' &&
        (monthsSince < 3 || monthsSince >= 6)
      ) {
        return false;
      }
      if (lastDonation === 'Within 3 months' && monthsSince >= 3) {
        return false;
      }
      if (availability === 'Available' && !donor.available) {
        return false;
      }
      if (availability === 'Unavailable' && donor.available) {
        return false;
      }
      return true;
    });
  }, [
    donors,
    selectedBloodGroup,
    country,
    stateVal,
    district,
    city,
    lastDonation,
    availability,
  ]);

  const handleClearAll = () => {
    setSelectedBloodGroup(null);
    setCountry('All Countries');
    setStateVal('All States');
    setDistrict('All Districts');
    setCity('All Cities');
    setLastDonation('All');
    setAvailability('All Availabilities');
  };

  const handleSelectOption = (value: string) => {
    if (!activePicker) return;
    switch (activePicker.key) {
      case 'country':
        setCountry(value);
        setStateVal('All States');
        setDistrict('All Districts');
        setCity('All Cities');
        break;
      case 'state':
        setStateVal(value);
        setDistrict('All Districts');
        setCity('All Cities');
        break;
      case 'district':
        setDistrict(value);
        setCity('All Cities');
        break;
      case 'city':
        setCity(value);
        break;
      case 'lastDonation':
        setLastDonation(value);
        break;
      case 'availability':
        setAvailability(value);
        break;
    }
    setActivePicker(null);
  };

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDonors(true)}
            tintColor="#B5122B"
          />
        }
      >
        {/* Red Filter Header */}
        <View className="bg-[#B5122B] px-5 pt-4 pb-6">
          <Text className="text-2xl font-extrabold text-white tracking-tight">
            Find Blood Donors
          </Text>
          <Text className="text-sm text-white/85 mt-1 mb-5">
            Search from {donors.length} registered{' '}
            {donors.length === 1 ? 'donor' : 'donors'}
          </Text>

          {/* BLOOD GROUP */}
          <Text className="text-xs font-extrabold tracking-wider text-white/80 mb-2.5">
            BLOOD GROUP
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-5">
            {BLOOD_GROUPS.map(group => {
              const isSelected = selectedBloodGroup === group;
              return (
                <TouchableOpacity
                  key={group}
                  activeOpacity={0.8}
                  onPress={() =>
                    setSelectedBloodGroup(isSelected ? null : group)
                  }
                  className={`px-4 py-2.5 rounded-xl border ${
                    isSelected
                      ? 'bg-white border-white'
                      : 'bg-white/15 border-white/25'
                  }`}
                >
                  <Text
                    className={`text-sm font-extrabold ${
                      isSelected ? 'text-[#B5122B]' : 'text-white'
                    }`}
                  >
                    {group}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 2-Column Filter Dropdowns */}
          <View className="gap-3.5">
            <View className="flex-row gap-3">
              <FilterSelect
                label="COUNTRY"
                value={country}
                onPress={() =>
                  setActivePicker({
                    key: 'country',
                    title: 'Select Country',
                    options: countryOptions,
                    selected: country,
                  })
                }
              />
              <FilterSelect
                label="STATE"
                value={stateVal}
                onPress={() =>
                  setActivePicker({
                    key: 'state',
                    title: 'Select State',
                    options: stateOptions,
                    selected: stateVal,
                  })
                }
              />
            </View>

            <View className="flex-row gap-3">
              <FilterSelect
                label="DISTRICT"
                value={district}
                onPress={() =>
                  setActivePicker({
                    key: 'district',
                    title: 'Select District',
                    options: districtOptions,
                    selected: district,
                  })
                }
              />
              <FilterSelect
                label="CITY"
                value={city}
                onPress={() =>
                  setActivePicker({
                    key: 'city',
                    title: 'Select City',
                    options: cityOptions,
                    selected: city,
                  })
                }
              />
            </View>

            <View className="flex-row gap-3">
              <FilterSelect
                label="LAST DONATION"
                value={lastDonation}
                onPress={() =>
                  setActivePicker({
                    key: 'lastDonation',
                    title: 'Last Donation',
                    options: LAST_DONATION_OPTIONS,
                    selected: lastDonation,
                  })
                }
              />
              <FilterSelect
                label="AVAILABILITY"
                value={availability}
                onPress={() =>
                  setActivePicker({
                    key: 'availability',
                    title: 'Availability',
                    options: AVAILABILITY_OPTIONS,
                    selected: availability,
                  })
                }
              />
            </View>
          </View>

          {/* Eligibility Note + Clear All */}
          <View className="flex-row items-center justify-between mt-4">
            <Text className="text-xs text-white/85 flex-1 mr-3">
              6+ months since the last donation is marked eligible.
            </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={handleClearAll}>
              <Text className="text-xs font-bold text-white underline">
                Clear all
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Results Section */}
        <View className="px-4 pt-5">
          {loading ? (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color="#B5122B" />
              <Text className="text-sm text-slate-500 mt-3">
                Loading donors...
              </Text>
            </View>
          ) : error ? (
            <View className="bg-white rounded-3xl p-6 items-center border border-red-100">
              <Text className="text-sm font-bold text-red-600 text-center">
                {error}
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => loadDonors()}
                className="mt-4 bg-[#B5122B] px-5 py-2.5 rounded-xl"
              >
                <Text className="text-white text-xs font-bold">Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text className="text-base font-extrabold text-slate-900 mb-3.5 px-1">
                {filteredDonors.length}{' '}
                {filteredDonors.length === 1 ? 'donor' : 'donors'} found
              </Text>

              <View className="gap-3.5">
                {filteredDonors.map(donor => (
                  <TouchableOpacity
                    key={String(donor.id)}
                    activeOpacity={0.85}
                    onPress={() => setSelectedDonor(donor)}
                    className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex-row items-center"
                  >
                    {/* Red Blood Group Badge */}
                    <View className="w-14 h-14 rounded-2xl bg-[#E11D48] items-center justify-center mr-3.5 shadow-sm">
                      <Text className="text-lg font-extrabold text-white">
                        {donor.bloodGroup}
                      </Text>
                    </View>

                    {/* Donor Info */}
                    <View className="flex-1 mr-2">
                      <View className="flex-row items-center">
                        <Text
                          numberOfLines={1}
                          className="text-base font-extrabold text-slate-900"
                        >
                          {donor.name}
                        </Text>
                        <View
                          className={`w-2.5 h-2.5 rounded-full ml-2 ${
                            donor.available ? 'bg-green-500' : 'bg-slate-300'
                          }`}
                        />
                      </View>

                      <View className="flex-row items-center mt-1">
                        <Phone size={13} color="#475569" />
                        <Text className="text-sm text-slate-600 ml-1.5">
                          {donor.phone}
                        </Text>
                      </View>

                      <Text className="text-xs text-slate-400 mt-1">
                        {donor.country} · Age {donor.age}
                      </Text>
                    </View>

                    {/* Right Status Pill + Quick Call & Message Buttons */}
                    <View className="items-end">
                      <View
                        className={`px-3 py-1 rounded-full ${
                          donor.available ? 'bg-green-100' : 'bg-slate-100'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            donor.available
                              ? 'text-green-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {donor.available ? 'Available' : 'Unavailable'}
                        </Text>
                      </View>

                      <View className="flex-row items-center gap-2 mt-2.5">
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={e => {
                            e.stopPropagation?.();
                            handleCallDonor(donor.phone);
                          }}
                          className="w-8 h-8 rounded-full bg-red-50 border border-red-100 items-center justify-center"
                        >
                          <Phone size={14} color="#C81935" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={e => {
                            e.stopPropagation?.();
                            handleMessageDonor(donor);
                          }}
                          className="w-8 h-8 rounded-full bg-green-50 border border-green-100 items-center justify-center"
                        >
                          <MessageSquare size={14} color="#16A34A" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}

                {filteredDonors.length === 0 && (
                  <View className="bg-white rounded-3xl p-8 items-center border border-slate-100">
                    <Text className="text-sm font-semibold text-slate-500">
                      No donors match your selected filters.
                    </Text>
                  </View>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* ================= DONOR DETAILS MODAL ================= */}
      <Modal
        visible={!!selectedDonor}
        animationType="slide"
        onRequestClose={() => setSelectedDonor(null)}
      >
        {selectedDonor && (
          <View className="flex-1 bg-[#F8FAFC]">
            <StatusBar barStyle="light-content" />

            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingBottom: 36 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Red Top Header */}
              <View className="bg-[#B5122B] pb-24">
                <SafeAreaView edges={['top']} className="px-5 pt-3">
                  {/* Circular Back Button */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setSelectedDonor(null)}
                    className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
                  >
                    <ChevronLeft size={22} color="#FFFFFF" />
                  </TouchableOpacity>

                  {/* Center Blood Group Box, Name & Status Pill */}
                  <View className="items-center mt-2">
                    <View className="w-24 h-24 rounded-3xl bg-white/15 border-2 border-white/30 items-center justify-center mb-4">
                      <Text className="text-3xl font-extrabold text-white">
                        {selectedDonor.bloodGroup}
                      </Text>
                    </View>

                    <Text className="text-2xl font-extrabold text-white tracking-tight">
                      {selectedDonor.name}
                    </Text>

                    <View
                      className={`mt-3 px-4 py-1.5 rounded-full flex-row items-center ${
                        selectedDonor.available
                          ? 'bg-[#22C55E]'
                          : 'bg-slate-500'
                      }`}
                    >
                      {selectedDonor.available ? (
                        <CheckCircle2 size={14} color="#FFFFFF" />
                      ) : (
                        <PauseCircle size={14} color="#FFFFFF" />
                      )}
                      <Text className="text-white text-xs font-extrabold ml-1.5">
                        {selectedDonor.available
                          ? 'Available to Donate'
                          : 'Currently Unavailable'}
                      </Text>
                    </View>
                  </View>
                </SafeAreaView>
              </View>

              {/* Floating Details Cards */}
              <View className="px-5 -mt-14 gap-4">
                {/* Personal & Contact Info Card */}
                <View className="bg-white rounded-3xl p-5 shadow-md border border-slate-100 gap-4">
                  <DetailRow
                    icon={<Droplet size={18} color="#C81935" />}
                    label="Blood Group"
                    value={selectedDonor.bloodGroup}
                    valueClassName="text-[#C81935]"
                  />
                  <DetailRow
                    icon={<Cake size={18} color="#C81935" />}
                    label="Age"
                    value={`${selectedDonor.age} years`}
                  />
                  <DetailRow
                    icon={<Phone size={18} color="#C81935" />}
                    label="Phone"
                    value={selectedDonor.phone}
                    rightAction={
                      <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => handleCallDonor(selectedDonor.phone)}
                          className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 items-center justify-center"
                        >
                          <Phone size={16} color="#C81935" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => handleMessageDonor(selectedDonor)}
                          className="w-9 h-9 rounded-xl bg-green-50 border border-green-100 items-center justify-center"
                        >
                          <MessageSquare size={16} color="#16A34A" />
                        </TouchableOpacity>
                      </View>
                    }
                  />
                  <DetailRow
                    icon={<Mail size={18} color="#C81935" />}
                    label="Email"
                    value={selectedDonor.email || 'Not provided'}
                  />
                  <DetailRow
                    icon={<Calendar size={18} color="#C81935" />}
                    label="Last Donation"
                    value={selectedDonor.lastDonationDate || 'No record'}
                  />
                </View>

                {/* Location Card */}
                <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 gap-4">
                  <Text className="text-xs font-extrabold tracking-widest text-[#C81935]">
                    LOCATION
                  </Text>

                  <DetailRow
                    icon={<Building2 size={18} color="#C81935" />}
                    label="City"
                    value={selectedDonor.city}
                  />
                  <DetailRow
                    icon={<MapPin size={18} color="#C81935" />}
                    label="District"
                    value={selectedDonor.district}
                  />
                  <DetailRow
                    icon={<MapPin size={18} color="#C81935" />}
                    label="State"
                    value={selectedDonor.state}
                  />
                  <DetailRow
                    icon={<Globe size={18} color="#C81935" />}
                    label="Country"
                    value={selectedDonor.country}
                  />
                </View>

                {/* Bottom Action Buttons: Call, Message, Email */}
                <View className="flex-row gap-2.5 mt-1">
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleCallDonor(selectedDonor.phone)}
                    className="flex-1 bg-[#C81935] py-4 rounded-2xl flex-row items-center justify-center shadow-sm"
                  >
                    <Phone size={17} color="#FFFFFF" />
                    <Text className="text-white text-sm font-extrabold ml-1.5">
                      Call
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleMessageDonor(selectedDonor)}
                    className="flex-1 bg-[#16A34A] py-4 rounded-2xl flex-row items-center justify-center shadow-sm"
                  >
                    <MessageSquare size={17} color="#FFFFFF" />
                    <Text className="text-white text-sm font-extrabold ml-1.5">
                      Message
                    </Text>
                  </TouchableOpacity>

                  {selectedDonor.email ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() =>
                        Linking.openURL(`mailto:${selectedDonor.email}`)
                      }
                      className="flex-1 bg-[#151A30] py-4 rounded-2xl flex-row items-center justify-center shadow-sm"
                    >
                      <Mail size={17} color="#FFFFFF" />
                      <Text className="text-white text-sm font-extrabold ml-1.5">
                        Email
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* ================= FILTER PICKER MODAL ================= */}
      <Modal
        visible={!!activePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePicker(null)}
      >
        <Pressable
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setActivePicker(null)}
        >
          <Pressable
            className="bg-white rounded-t-3xl p-5 max-h-[60%]"
            onPress={() => {}}
          >
            <Text className="text-lg font-extrabold text-slate-900 mb-3">
              {activePicker?.title}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {activePicker?.options.map(option => {
                const isSelected = option === activePicker.selected;
                return (
                  <TouchableOpacity
                    key={option}
                    activeOpacity={0.7}
                    onPress={() => handleSelectOption(option)}
                    className={`py-3.5 px-4 rounded-xl mb-1.5 flex-row items-center justify-between ${
                      isSelected ? 'bg-red-50' : 'bg-transparent'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        isSelected ? 'text-[#C81935]' : 'text-slate-700'
                      }`}
                    >
                      {option}
                    </Text>
                    {isSelected && <Check size={16} color="#C81935" />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onPress: () => void;
}

function FilterSelect({ label, value, onPress }: FilterSelectProps) {
  return (
    <View className="flex-1">
      <Text className="text-[11px] font-extrabold tracking-wider text-white/80 mb-1.5">
        {label}
      </Text>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        className="bg-white/15 border border-white/25 rounded-xl px-3.5 py-3 flex-row items-center justify-between"
      >
        <Text
          numberOfLines={1}
          className="text-sm font-semibold text-white flex-1 mr-1.5"
        >
          {value}
        </Text>
        <ChevronDown size={15} color="rgba(255, 255, 255, 0.85)" />
      </TouchableOpacity>
    </View>
  );
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
  rightAction?: React.ReactNode;
}

function DetailRow({
  icon,
  label,
  value,
  valueClassName = 'text-slate-900',
  rightAction,
}: DetailRowProps) {
  return (
    <View className="flex-row items-center">
      <View className="w-9 items-start justify-center">{icon}</View>
      <View className="flex-1 mr-2">
        <Text className="text-xs font-medium text-slate-400">{label}</Text>
        <Text className={`text-sm font-extrabold mt-0.5 ${valueClassName}`}>
          {value}
        </Text>
      </View>
      {rightAction}
    </View>
  );
}