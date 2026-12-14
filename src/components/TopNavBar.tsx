import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Droplet,
  Info,
  Lightbulb,
  Megaphone,
  Menu,
  UserPlus,
} from 'lucide-react-native';

export type NavDestination =
  | 'home'
  | 'dashboard'
  | 'findDonors'
  | 'register'
  | 'facts'
  | 'about'
  | 'refer';

interface TopNavBarProps {
  activeScreen?: string;
  onNavigate: (screen: NavDestination) => void;
}

const MAIN_ITEMS: {
  id: NavDestination;
  Icon: React.ComponentType<{ size?: number; color?: string; fill?: string }>;
  label: string;
}[] = [
  { id: 'findDonors', Icon: Droplet, label: 'Find Blood Donors' },
  { id: 'register', Icon: UserPlus, label: 'Register As Blood Donor' },
  { id: 'facts', Icon: Lightbulb, label: 'Blood Donation Facts' },
  { id: 'about', Icon: Info, label: 'About Us' },
  { id: 'refer', Icon: Megaphone, label: 'Refer the App' },
];

export default function TopNavBar({
  activeScreen,
  onNavigate,
}: TopNavBarProps) {
  const [drawerVisible, setDrawerVisible] = useState(false);

  const handleSelect = (screen: NavDestination) => {
    setDrawerVisible(false);
    onNavigate(screen);
  };

  return (
    <>
      {/* ================= TOP HEADER BAR ================= */}
      <View
        className="bg-[#B5122B] border-b border-white/20 shadow-md z-10"
        style={{ elevation: 6 }}
      >
        <SafeAreaView
          edges={['top']}
          className="flex-row items-center justify-between px-4 py-3"
        >
          {/* Left: Logo + Brand Name */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onNavigate('home')}
            className="flex-row items-center"
          >
            <View className="w-11 h-11 rounded-full bg-[#FACC15] items-center justify-center mr-3 overflow-hidden p-1.5 shadow-sm">
              <Image
                source={require('../assets/lion-logo.png')}
                className="w-11 h-11 rounded-full"
                resizeMode="contain"
              />
            </View>

            <View>
              <Text className="text-[11px] font-extrabold tracking-widest text-[#FACC15]">
                LIONS
              </Text>
              <Text className="text-lg font-extrabold text-white leading-6">
                International
              </Text>
            </View>
          </TouchableOpacity>

          {/* Right: Hamburger Menu Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setDrawerVisible(true)}
            className="w-11 h-11 rounded-xl bg-white/15 items-center justify-center"
          >
            <Menu size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </SafeAreaView>
      </View>

      {/* ================= NAVIGATION DRAWER MODAL ================= */}
      <Modal
        visible={drawerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerVisible(false)}
      >
        <View className="flex-1 flex-row bg-black/50">
          {/* Drawer Panel */}
          <View className="w-[82%] max-w-[320px] bg-white h-full shadow-xl">
            {/* Drawer Red Header */}
            <View className="bg-[#B5122B] pb-6 items-center">
              <SafeAreaView edges={['top']} className="items-center px-6 pt-5">
                {/* Circular Gold-Bordered Logo */}
                <View className="relative mb-3.5">
                  <View className="w-20 h-20 rounded-full bg-[#C81935] border-4 border-[#EAB308] items-center justify-center p-2.5 shadow">
                    <Image
                      source={require('../assets/lion-logo.png')}
                      className="w-20 h-20 rounded-full"
                      resizeMode="contain"
                    />
                  </View>
                </View>

                <Text className="text-lg font-extrabold text-white">
                  Lions Blood Donor
                </Text>
                <Text className="text-xs text-white/85 mt-1">
                  Serve Humanity
                </Text>
              </SafeAreaView>
            </View>

            {/* Drawer Menu Items */}
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingVertical: 14 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Primary Navigation */}
              {MAIN_ITEMS.map(({ id, Icon, label }) => {
                const isActive = activeScreen === id;
                return (
                  <TouchableOpacity
                    key={id}
                    activeOpacity={0.7}
                    onPress={() => handleSelect(id)}
                    className={`flex-row items-center px-5 py-4 ${
                      isActive ? 'bg-red-50' : 'bg-transparent'
                    }`}
                  >
                    <View className="w-10 items-start justify-center">
                      <Icon
                        size={20}
                        color={isActive ? '#C81935' : '#475569'}
                      />
                    </View>
                    <Text
                      className={`text-base font-bold ${
                        isActive ? 'text-[#C81935]' : 'text-slate-900'
                      }`}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Bottom Cancel Button */}
            <SafeAreaView
              edges={['bottom']}
              className="px-5 py-3 border-t border-slate-100"
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setDrawerVisible(false)}
                className="w-full bg-slate-100 py-3.5 rounded-2xl items-center justify-center"
              >
                <Text className="text-sm font-bold text-slate-700">Cancel</Text>
              </TouchableOpacity>
            </SafeAreaView>
          </View>

          {/* Tap Outside to Close */}
          <Pressable
            className="flex-1"
            onPress={() => setDrawerVisible(false)}
          />
        </View>
      </Modal>
    </>
  );
}