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
import { fetchAdminStats } from '../services/api';

interface AdminDashboardScreenProps {
  onLogout?: () => void;
}

interface AdminStats {
  summary: {
    totalDonors: number;
    availableDonors: number;
    unavailableDonors: number;
    totalCountries: number;
  };
  byBloodGroup: { group: string; count: number }[];
  byCountry: { name: string; count: number }[];
}

const ALL_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function AdminDashboardScreen({
  onLogout,
}: AdminDashboardScreenProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const statsRes = await fetchAdminStats();
      setStats(statsRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const totalDonors = Number(stats?.summary?.totalDonors ?? 0);
  const availableDonors = Number(stats?.summary?.availableDonors ?? 0);
  const unavailableDonors = Number(stats?.summary?.unavailableDonors ?? 0);
  const totalCountries = Number(stats?.summary?.totalCountries ?? 0);

  const availablePercent =
    totalDonors > 0 ? Math.round((availableDonors / totalDonors) * 100) : 0;

  const bloodGroupCounts = useMemo(() => {
    const map = new Map<string, number>();
    (stats?.byBloodGroup || []).forEach(item => {
      map.set(item.group, Number(item.count));
    });
    return ALL_BLOOD_GROUPS.map(group => ({
      group,
      count: map.get(group) ?? 0,
    }));
  }, [stats]);

  const maxBloodCount = Math.max(1, ...bloodGroupCounts.map(b => b.count));

  const countries = stats?.byCountry || [];
  const maxCountryCount = Math.max(
    1,
    ...countries.map(c => Number(c.count) || 0),
  );

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      {/* Top Header */}
      <View className="bg-[#B5122B] pb-5">
        <SafeAreaView edges={['top']} className="px-5 pt-3">
          {/* Title & Logout Row */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-xs font-extrabold tracking-widest text-[#FACC15]">
                LIONS INTERNATIONAL · ADMIN
              </Text>
              <Text className="text-2xl font-extrabold text-white mt-0.5">
                Admin Dashboard
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onLogout}
              className="flex-row items-center bg-white/10 border border-white/20 px-4 py-2.5 rounded-xl"
            >
              <Text className="text-sm mr-1.5">🔒</Text>
              <Text className="text-white text-sm font-bold">Logout</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#B5122B" />
          <Text className="text-sm text-slate-500 mt-3">
            Loading dashboard...
          </Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-sm font-bold text-red-600 text-center">
            {error}
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => loadDashboardData()}
            className="mt-4 bg-[#B5122B] px-6 py-3 rounded-xl"
          >
            <Text className="text-white text-sm font-bold">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 36, gap: 16 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadDashboardData(true)}
              tintColor="#B5122B"
            />
          }
        >
          {/* 2x2 Stat Cards */}
          <View className="flex-row flex-wrap justify-between gap-y-4">
            <StatCard
              icon="👥"
              value={String(totalDonors)}
              valueColor="text-slate-900"
              title="Total Donors"
              subtitle="Registered"
            />
            <StatCard
              icon="✅"
              value={String(availableDonors)}
              valueColor="text-green-600"
              title="Available"
              subtitle={`${availablePercent}% of total`}
            />
            <StatCard
              icon="⏸️"
              value={String(unavailableDonors)}
              valueColor="text-orange-500"
              title="Unavailable"
              subtitle="Temporarily"
            />
            <StatCard
              icon="🌍"
              value={String(totalCountries)}
              valueColor="text-blue-600"
              title="Countries"
              subtitle="Global reach"
            />
          </View>

          {/* Donors by Blood Group */}
          <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-4">
              Donors by Blood Group
            </Text>

            <View className="gap-3">
              {bloodGroupCounts.map(item => {
                const widthPercent =
                  item.count > 0
                    ? Math.max(12, Math.round((item.count / maxBloodCount) * 100))
                    : 0;
                return (
                  <View
                    key={item.group}
                    className="flex-row items-center gap-3"
                  >
                    <Text className="w-10 text-sm font-bold text-slate-800 text-right">
                      {item.group}
                    </Text>

                    <View className="flex-1 h-7 bg-slate-100 rounded-full overflow-hidden">
                      {item.count > 0 && (
                        <View
                          style={{ width: `${widthPercent}%` }}
                          className="h-full bg-[#C81935] rounded-full items-end justify-center pr-2.5"
                        >
                          <Text className="text-xs font-bold text-white">
                            {item.count}
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text className="w-6 text-sm font-semibold text-slate-500 text-right">
                      {item.count}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Donors by Country */}
          <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-4">
              Donors by Country
            </Text>

            {countries.length === 0 ? (
              <Text className="text-sm text-slate-400">
                No donor country data yet.
              </Text>
            ) : (
              <View className="gap-3.5">
                {countries.map(item => {
                  const count = Number(item.count) || 0;
                  const widthPercent = Math.max(
                    8,
                    Math.round((count / maxCountryCount) * 100),
                  );
                  return (
                    <View
                      key={item.name}
                      className="flex-row items-center justify-between"
                    >
                      <View className="flex-row items-center w-32">
                        <Text className="text-base mr-2">🌍</Text>
                        <Text
                          numberOfLines={1}
                          className="text-sm font-semibold text-slate-700 flex-1"
                        >
                          {item.name}
                        </Text>
                      </View>

                      <View className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden mx-3">
                        <View
                          style={{ width: `${widthPercent}%` }}
                          className="h-full bg-[#151A30] rounded-full"
                        />
                      </View>

                      <Text className="w-7 text-sm font-bold text-slate-600 text-right">
                        {count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Availability Status */}
          <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-4">
              Availability Status
            </Text>

            <View className="flex-row items-center">
              {/* Circular Percentage Ring */}
              <View className="w-24 h-24 rounded-full border-8 border-green-500 items-center justify-center mr-5 bg-white">
                <Text className="text-lg font-extrabold text-slate-900">
                  {availablePercent}%
                </Text>
                <Text className="text-xs text-slate-500">avail.</Text>
              </View>

              {/* Legend */}
              <View className="flex-1 gap-2.5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <View className="w-3 h-3 rounded-full bg-green-500 mr-2.5" />
                    <Text className="text-sm text-slate-600">Available</Text>
                  </View>
                  <Text className="text-sm font-extrabold text-slate-900">
                    {availableDonors} donors
                  </Text>
                </View>

                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <View className="w-3 h-3 rounded-full bg-slate-200 mr-2.5" />
                    <Text className="text-sm text-slate-600">Unavailable</Text>
                  </View>
                  <Text className="text-sm font-extrabold text-slate-900">
                    {unavailableDonors} donors
                  </Text>
                </View>

                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <View className="w-3 h-3 rounded-full bg-[#C81935] mr-2.5" />
                    <Text className="text-sm text-slate-600">Total</Text>
                  </View>
                  <Text className="text-sm font-extrabold text-slate-900">
                    {totalDonors} donors
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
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