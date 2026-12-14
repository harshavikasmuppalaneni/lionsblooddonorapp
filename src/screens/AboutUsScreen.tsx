import React from 'react';
import {
  Linking,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface AboutUsScreenProps {
  onBack?: () => void;
}

const IMPACT_STATS = [
  { value: '1.4M+', label: 'Members' },
  { value: '200+', label: 'Countries' },
  { value: '50K+', label: 'Blood Drives/yr' },
  { value: '1M+', label: 'Lives Saved' },
];

export default function AboutUsScreen({ onBack }: AboutUsScreenProps) {
  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Red Top Header */}
        <View className="bg-[#B5122B] px-5 pt-4 pb-6">
          {onBack && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBack}
              className="self-start py-1 mb-2"
            >
              <Text className="text-white/90 text-sm font-semibold">
                ← Back
              </Text>
            </TouchableOpacity>
          )}

          {/* Header Title Row */}
          <View className="flex-row items-center mb-5">
            <View className="w-12 h-12 rounded-2xl bg-white/15 items-center justify-center mr-3.5">
              <Text className="text-2xl">🦁</Text>
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                About Us
              </Text>
              <Text className="text-sm text-white/85 mt-0.5">
                Lions Club International
              </Text>
            </View>
          </View>

          {/* 3 Header Stat Boxes */}
          <View className="flex-row gap-2.5">
            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">1.4M+</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                MEMBERS
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">200+</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                COUNTRIES
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">1M+</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1 text-center">
                LIVES SAVED
              </Text>
            </View>
          </View>
        </View>

        {/* Content Cards */}
        <View className="px-5 pt-5 gap-4">
          {/* Who We Are */}
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-2.5">
              🦁 Who We Are
            </Text>
            <Text className="text-sm text-slate-600 leading-6">
              Lions Clubs International is the world's largest service club
              organization with over 1.4 million members in 200+ countries. Our
              blood donor network connects donors with recipients to save lives
              every day.
            </Text>
          </View>

          {/* Our Mission */}
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-2.5">
              🎯 Our Mission
            </Text>
            <Text className="text-sm text-slate-600 leading-6">
              To empower volunteers to serve their communities, meet
              humanitarian needs, and encourage peace and international
              understanding through Lions clubs.
            </Text>
          </View>

          {/* Our Impact */}
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-4">
              📊 Our Impact
            </Text>

            <View className="flex-row flex-wrap justify-between gap-y-3">
              {IMPACT_STATS.map(item => (
                <View
                  key={item.label}
                  className="w-[48%] bg-[#FEF2F2] rounded-2xl py-4 px-3 items-center justify-center"
                >
                  <Text className="text-2xl font-extrabold text-[#C81935]">
                    {item.value}
                  </Text>
                  <Text className="text-xs font-medium text-slate-600 mt-1 text-center">
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Contact Us */}
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <Text className="text-lg font-extrabold text-slate-900 mb-3.5">
              📞 Contact Us
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => Linking.openURL('https://www.lionsclubs.org')}
              className="flex-row items-center mb-3"
            >
              <Text className="text-base mr-2.5">🌐</Text>
              <Text className="text-sm text-slate-700">www.lionsclubs.org</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => Linking.openURL('mailto:info@lionsclubs.org')}
              className="flex-row items-center mb-3"
            >
              <Text className="text-base mr-2.5">✉️</Text>
              <Text className="text-sm text-slate-700">info@lionsclubs.org</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => Linking.openURL('tel:+16305715466')}
              className="flex-row items-center mb-3"
            >
              <Text className="text-base mr-2.5">📞</Text>
              <Text className="text-sm text-slate-700">+1-630-571-5466</Text>
            </TouchableOpacity>

            <View className="flex-row items-start">
              <Text className="text-base mr-2.5">📍</Text>
              <Text className="text-sm text-slate-700 leading-5 flex-1">
                300 W. 22nd Street, Oak Brook, IL 60523-8842, USA
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}