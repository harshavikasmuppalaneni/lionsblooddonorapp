import React, { useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  Share,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface ReferAppScreenProps {
  onBack?: () => void;
}

const APP_LINK = 'https://lionsblooddonor.org/app';
const SHARE_MESSAGE = `Join the Lions Blood Donor App and help save lives! Download here: ${APP_LINK}`;

const SHARE_OPTIONS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: '💬' },
  { id: 'facebook', label: 'Facebook', icon: '📘' },
  { id: 'twitter', label: 'Twitter', icon: '🐦' },
  { id: 'sms', label: 'SMS', icon: '📲' },
] as const;

export default function ReferAppScreen({ onBack }: ReferAppScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    Alert.alert('Link Copied', APP_LINK);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async (platform: (typeof SHARE_OPTIONS)[number]['id']) => {
    const encodedMsg = encodeURIComponent(SHARE_MESSAGE);
    const encodedUrl = encodeURIComponent(APP_LINK);

    try {
      if (platform === 'whatsapp') {
        const url = `whatsapp://send?text=${encodedMsg}`;
        const supported = await Linking.canOpenURL(url);
        if (supported) {
          await Linking.openURL(url);
          return;
        }
      } else if (platform === 'sms') {
        await Linking.openURL(`sms:?body=${encodedMsg}`);
        return;
      } else if (platform === 'twitter') {
        await Linking.openURL(
          `https://twitter.com/intent/tweet?text=${encodedMsg}`,
        );
        return;
      } else if (platform === 'facebook') {
        await Linking.openURL(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        );
        return;
      }

      await Share.share({ message: SHARE_MESSAGE });
    } catch {
      await Share.share({ message: SHARE_MESSAGE });
    }
  };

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
              <Text className="text-2xl">📢</Text>
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                Refer the App
              </Text>
              <Text className="text-sm text-white/85 mt-0.5">
                Spread the word, save more lives
              </Text>
            </View>
          </View>

          {/* 3 Header Stat Boxes */}
          <View className="flex-row gap-2.5">
            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">1</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                SHARE
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">3</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                LIVES SAVED
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">100%</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1 text-center">
                FREE APP
              </Text>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View className="px-5 pt-5 gap-4">
          {/* App Referral Card */}
          <View className="bg-white rounded-3xl p-6 items-center shadow-sm border border-slate-100">
            {/* Blood Drop Badge */}
            <View className="w-28 h-28 rounded-3xl bg-slate-100 items-center justify-center mb-5">
              <Text className="text-5xl">🩸</Text>
            </View>

            <Text className="text-xl font-extrabold text-slate-900 text-center">
              Lions Blood Donor App
            </Text>
            <Text className="text-sm text-slate-500 mt-1.5 text-center mb-5">
              Every share could help save a life
            </Text>

            {/* Copy Link Box */}
            <View className="w-full flex-row items-center bg-[#F8FAFC] border border-slate-200 rounded-2xl p-2 pl-4">
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                className="flex-1 text-sm text-slate-600 mr-2"
              >
                {APP_LINK}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleCopy}
                className="bg-[#C81935] px-5 py-2.5 rounded-xl"
              >
                <Text className="text-white text-sm font-bold">
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Share Via Card */}
          <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <Text className="text-base font-extrabold text-slate-900 mb-4">
              Share via
            </Text>

            <View className="flex-row justify-between gap-2">
              {SHARE_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.75}
                  onPress={() => handleShare(option.id)}
                  className="flex-1 bg-[#F8FAFC] border border-slate-100 rounded-2xl py-4 items-center justify-center"
                >
                  <Text className="text-2xl mb-1.5">{option.icon}</Text>
                  <Text className="text-xs font-semibold text-slate-700">
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bottom Quote Banner */}
          <View className="bg-[#C81935] rounded-2xl py-6 px-5 items-center justify-center shadow-sm">
            <Text className="text-xl font-extrabold text-white text-center">
              "Donate Blood, Give Life"
            </Text>
            <Text className="text-sm text-white/85 mt-1.5">
              — Lions Club International
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}