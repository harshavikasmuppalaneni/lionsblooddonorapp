import React from 'react';
import {
  Dimensions,
  Image,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const DOT_SPACING = 28;
const COLS = Math.ceil(width / DOT_SPACING);
const ROWS = Math.ceil(height / DOT_SPACING);

interface HomeScreenProps {
  onGetStarted?: () => void;
  onBrowseGuest?: () => void;
}

export default function HomeScreen({
  onGetStarted,
  onBrowseGuest,
}: HomeScreenProps) {
  return (
    <View className="flex-1 bg-[#C81935] relative overflow-hidden">
      <StatusBar barStyle="light-content" />

      {/* Decorative Background Circles */}
      <View
        pointerEvents="none"
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10"
      />
      <View
        pointerEvents="none"
        className="absolute top-1/3 -left-24 w-52 h-52 rounded-full bg-white/10"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-white/10"
      />

      {/* Subtle Background Dot Grid */}
      <View pointerEvents="none" className="absolute inset-0">
        {Array.from({ length: ROWS }).map((_, rowIdx) => (
          <View
            key={rowIdx}
            className="flex-row justify-around"
            style={{ height: DOT_SPACING }}
          >
            {Array.from({ length: COLS }).map((__, colIdx) => (
              <View
                key={colIdx}
                className="w-1 h-1 rounded-full bg-white/15 self-center"
              />
            ))}
          </View>
        ))}
      </View>

      <SafeAreaView className="flex-1 justify-between px-6 py-6">
        {/* Top / Center Hero Section */}
        <View className="flex-1 items-center justify-center">
          {/* Logo Card with Blood Drop Badge */}
          <View className="relative mb-7">
            <View className="w-24 h-24 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center shadow-lg p-3">
              <Image
                source={require('../assets/lion-logo.png')}
                className="w-24 h-24"
                resizeMode="contain"
              />
            </View>
            {/* <View className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl bg-[#FACC15] border-4 border-[#C81935] items-center justify-center shadow">
              <Image
                source={require('../assets/lion-logo.jpeg')}
                className="w-6 h-6"
                resizeMode="contain"
              />
            </View> */}
          </View>

          {/* Subtitle */}
          <Text className="text-xs font-semibold uppercase tracking-[3px] text-white/80 mb-2">
            Lions Club International
          </Text>

          {/* Main Title */}
          <Text className="text-5xl font-extrabold text-white text-center leading-[54px]">
            {'Blood\nDonor'}
          </Text>

          {/* Gold Divider */}
          <View className="w-14 h-1 rounded-full bg-[#FACC15] my-5" />

          {/* Tagline */}
          <Text className="text-base text-white/90 text-center leading-6 px-3">
            Connecting life-saving blood donors with those in need — across
            cities, states, and beyond. Join the movement to save lives today.
          </Text>
        </View>

        {/* Bottom Actions & Footer */}
        <View className="w-full pb-2">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onGetStarted}
            className="w-full bg-white py-4 rounded-2xl items-center justify-center shadow-md"
          >
            <Text className="text-[#C81935] text-lg font-bold">
              Get Started
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBrowseGuest}
            className="w-full bg-white/5 border border-white/40 py-4 rounded-2xl items-center justify-center mt-3.5"
          >
            <Text className="text-white text-base font-bold">
              Browse as Guest
            </Text>
          </TouchableOpacity>

          <Text className="text-xs text-white/70 text-center mt-5">
            Lions Club International · Serving Humanity Since 1917
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}