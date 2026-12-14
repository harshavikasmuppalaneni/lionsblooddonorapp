import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchDonors } from '../services/api';

interface DashboardScreenProps {
  onNavigateLogin?: () => void;
  onNavigateRegister?: () => void;
  onNavigateFindDonors?: () => void;
  onNavigateAdmin?: () => void;
}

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

const ALL_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const COUNTRY_FLAGS: Record<string, string> = {
  India: '🇮🇳',
};

export default function DashboardScreen({
  onNavigateLogin,
  onNavigateRegister,
  onNavigateFindDonors,
  onNavigateAdmin,
}: DashboardScreenProps) {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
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
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalDonors = donors.length;
  const availableCount = useMemo(
    () => donors.filter(d => d.available).length,
    [donors],
  );
  const availablePercent =
    totalDonors > 0 ? Math.round((availableCount / totalDonors) * 100) : 0;

  const bloodGroupStats = useMemo(() => {
    return ALL_BLOOD_GROUPS.map(group => {
      const matching = donors.filter(d => d.bloodGroup === group);
      const avail = matching.filter(d => d.available).length;
      return {
        group,
        total: matching.length,
        available: avail,
      };
    });
  }, [donors]);

  const maxBloodCount = Math.max(1, ...bloodGroupStats.map(b => b.total));
  const coveredBloodTypes = bloodGroupStats.filter(b => b.total > 0).length;

  const countryStats = useMemo(() => {
    const counts = new Map<string, number>();
    donors.forEach(d => {
      if (d.country) {
        counts.set(d.country, (counts.get(d.country) || 0) + 1);
      }
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        flag: COUNTRY_FLAGS[name] || '🌍',
      }))
      .sort((a, b) => b.count - a.count);
  }, [donors]);

  const maxCountryCount = Math.max(1, ...countryStats.map(c => c.count));
  const recentDonors = useMemo(() => donors.slice(0, 4), [donors]);

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor="#B5122B"
          />
        }
      >
        {/* Red Top Header */}
        <View className="bg-[#C81935] pb-16">
          <SafeAreaView edges={['top']} className="px-5 pt-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-xs font-extrabold tracking-widest text-white/80">
                  DASHBOARD
                </Text>
                <Text className="text-3xl font-extrabold text-white tracking-tight mt-0.5">
                  Lions Blood Donor
                </Text>
                <Text className="text-xs font-medium text-white/80 mt-1">
                  Lions Club International · Est. 1917
                </Text>
              </View>

              <View className="w-14 h-14 rounded-2xl bg-[#FACC15] items-center justify-center shadow-sm">
                <Text className="text-3xl">🦁</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Main Body */}
        <View className="px-4 -mt-10 gap-4">
          {loading ? (
            <View className="bg-white rounded-3xl p-10 items-center shadow-sm border border-slate-100">
              <ActivityIndicator size="large" color="#C81935" />
              <Text className="text-sm text-slate-500 mt-3">
                Loading dashboard...
              </Text>
            </View>
          ) : error ? (
            <View className="bg-white rounded-3xl p-6 items-center shadow-sm border border-red-100">
              <Text className="text-sm font-bold text-red-600 text-center">
                {error}
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => loadData()}
                className="mt-4 bg-[#C81935] px-5 py-2.5 rounded-xl"
              >
                <Text className="text-white text-xs font-bold">Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* 2x2 Summary Stat Cards */}
              <View className="flex-row flex-wrap justify-between gap-y-3.5">
                <StatCard
                  icon="👥"
                  value={String(totalDonors)}
                  valueColor="text-slate-900"
                  title="Total Donors"
                  subtitle="Registered worldwide"
                />
                <StatCard
                  icon="✅"
                  value={String(availableCount)}
                  valueColor="text-green-600"
                  title="Available Now"
                  subtitle={`${availablePercent}% of total`}
                />
                <StatCard
                  icon="🌍"
                  value={String(countryStats.length)}
                  valueColor="text-blue-600"
                  title="Countries"
                  subtitle="Global reach"
                />
                <StatCard
                  icon="🩸"
                  value={String(coveredBloodTypes)}
                  valueColor="text-[#C81935]"
                  title="Blood Types"
                  subtitle={
                    coveredBloodTypes === 8
                      ? 'All groups covered'
                      : `${coveredBloodTypes} of 8 covered`
                  }
                />
              </View>

              {/* Blood Group Distribution */}
              <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-lg font-extrabold text-slate-900">
                    Blood Group Distribution
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={onNavigateFindDonors}
                  >
                    <Text className="text-sm font-bold text-[#C81935]">
                      View all →
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="gap-3">
                  {bloodGroupStats.map(item => {
                    const widthPercent =
                      item.total > 0
                        ? Math.max(
                            14,
                            Math.round((item.total / maxBloodCount) * 100),
                          )
                        : 0;
                    return (
                      <View
                        key={item.group}
                        className="flex-row items-center gap-3"
                      >
                        <Text className="w-9 text-sm font-extrabold text-slate-800 text-right">
                          {item.group}
                        </Text>

                        <View className="flex-1 h-7 bg-slate-100 rounded-full overflow-hidden">
                          {item.total > 0 && (
                            <View
                              style={{ width: `${widthPercent}%` }}
                              className="h-full bg-[#E11D48] rounded-full items-end justify-center pr-2.5"
                            >
                              <Text className="text-xs font-extrabold text-white">
                                {item.total}
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text className="w-14 text-xs font-bold text-green-600 text-right">
                          {item.available} avail.
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Quick Actions */}
              <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <Text className="text-lg font-extrabold text-slate-900 mb-4">
                  Quick Actions
                </Text>

                <View className="flex-row justify-between gap-2.5">
                  <QuickActionTile
                    icon="🔐"
                    label="Login"
                    onPress={onNavigateLogin}
                  />
                  <QuickActionTile
                    icon="📝"
                    label="Register"
                    onPress={onNavigateRegister}
                  />
                  <QuickActionTile
                    icon="🔍"
                    label="Find"
                    onPress={onNavigateFindDonors}
                  />
                  <QuickActionTile
                    icon="🛡️"
                    label="Admin"
                    onPress={onNavigateAdmin}
                  />
                </View>
              </View>

              {/* Donors by Country */}
              <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <Text className="text-lg font-extrabold text-slate-900 mb-4">
                  Donors by Country
                </Text>

                {countryStats.length === 0 ? (
                  <Text className="text-sm text-slate-400">
                    No country data available yet.
                  </Text>
                ) : (
                  <View className="gap-3.5">
                    {countryStats.map(item => {
                      const widthPercent = Math.max(
                        8,
                        Math.round((item.count / maxCountryCount) * 100),
                      );
                      return (
                        <View
                          key={item.name}
                          className="flex-row items-center justify-between"
                        >
                          <View className="flex-row items-center flex-1 mr-3">
                            <Text className="text-lg mr-3">{item.flag}</Text>
                            <Text
                              numberOfLines={1}
                              className="text-sm font-bold text-slate-700"
                            >
                              {item.name}
                            </Text>
                          </View>

                          <View className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden mr-3">
                            <View
                              style={{ width: `${widthPercent}%` }}
                              className="h-full bg-[#C81935] rounded-full"
                            />
                          </View>

                          <Text className="w-7 text-sm font-extrabold text-slate-600 text-right">
                            {item.count}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* Recent Donors */}
              <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-lg font-extrabold text-slate-900">
                    Recent Donors
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={onNavigateFindDonors}
                  >
                    <Text className="text-sm font-bold text-[#C81935]">
                      See all →
                    </Text>
                  </TouchableOpacity>
                </View>

                {recentDonors.length === 0 ? (
                  <Text className="text-sm text-slate-400">
                    No donors registered yet.
                  </Text>
                ) : (
                  <View className="gap-2.5">
                    {recentDonors.map(donor => (
                      <TouchableOpacity
                        key={String(donor.id)}
                        activeOpacity={0.8}
                        onPress={onNavigateFindDonors}
                        className={`flex-row items-center p-2.5 rounded-2xl ${
                          donor.available ? 'bg-transparent' : 'bg-slate-50'
                        }`}
                      >
                        <View className="w-12 h-12 rounded-2xl bg-[#E11D48] items-center justify-center mr-3.5 shadow-sm">
                          <Text className="text-base font-extrabold text-white">
                            {donor.bloodGroup}
                          </Text>
                        </View>

                        <View className="flex-1 mr-2">
                          <Text className="text-base font-extrabold text-slate-900">
                            {donor.name}
                          </Text>
                          <Text className="text-xs text-slate-400 mt-0.5">
                            {donor.city}, {donor.country}
                          </Text>
                        </View>

                        <View
                          className={`w-2.5 h-2.5 rounded-full ${
                            donor.available ? 'bg-green-500' : 'bg-slate-300'
                          }`}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Become a Donor CTA Banner */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onNavigateRegister}
                className="bg-[#C81935] rounded-3xl p-5 flex-row items-center justify-between shadow-sm"
              >
                <View className="flex-1 pr-3">
                  <Text className="text-xl font-extrabold text-white">
                    Become a Donor
                  </Text>
                  <Text className="text-sm text-white/85 mt-1">
                    Your blood can save 3 lives today
                  </Text>
                </View>

                <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center">
                  <Text className="text-2xl">🩸</Text>
                </View>
              </TouchableOpacity>

              {/* Footer */}
              <Text className="text-center text-[11px] font-bold tracking-widest text-slate-300 mt-2">
                LIONS CLUB INTERNATIONAL · SERVING SINCE 1917
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

interface StatCardProps {
  icon: string;
  value: string;
  valueColor: string;
  title: string;
  subtitle: string;
}

function StatCard({
  icon,
  value,
  valueColor,
  title,
  subtitle,
}: StatCardProps) {
  return (
    <View className="w-[48%] bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-2xl">{icon}</Text>
        <View className="w-2.5 h-2.5 rounded-full bg-green-500" />
      </View>

      <Text className={`text-3xl font-extrabold ${valueColor}`}>{value}</Text>
      <Text className="text-sm font-bold text-slate-800 mt-1">{title}</Text>
      <Text className="text-xs text-slate-400 mt-0.5">{subtitle}</Text>
    </View>
  );
}

interface QuickActionTileProps {
  icon: string;
  label: string;
  onPress?: () => void;
}

function QuickActionTile({ icon, label, onPress }: QuickActionTileProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className="flex-1 bg-[#F8FAFC] border border-slate-100 rounded-2xl py-4 items-center justify-center"
    >
      <Text className="text-2xl mb-1.5">{icon}</Text>
      <Text className="text-xs font-bold text-slate-700">{label}</Text>
    </TouchableOpacity>
  );
}