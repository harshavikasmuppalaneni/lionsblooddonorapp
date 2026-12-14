import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplet,
  Globe,
  Heart,
  HeartPulse,
  Lightbulb,
  Stethoscope,
} from 'lucide-react-native';

interface BloodDonationFactsScreenProps {
  onBack?: () => void;
  onRegisterDonor?: () => void;
  onNavigateFindDonors?: () => void;
}

interface FactItem {
  id: number;
  title: string;
  badge: string;
  details: string;
}

interface TopicData {
  id: string;
  Icon: React.ComponentType<{ size?: number; color?: string; fill?: string }>;
  label: string;
  upperLabel: string;
  accentBg: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  badgeBg: string;
  badgeText: string;
  facts: FactItem[];
}

const TOPICS: TopicData[] = [
  {
    id: 'why-donate',
    Icon: Heart,
    label: 'Why Donate',
    upperLabel: 'WHY DONATE',
    accentBg: '#E11D48',
    pillBg: '#FFF1F2',
    pillBorder: '#FECDD3',
    pillText: '#BE123C',
    badgeBg: '#FFF1F2',
    badgeText: '#BE123C',
    facts: [
      {
        id: 1,
        title: 'Every 2 Seconds Someone Needs Blood',
        badge: '1 donation needed every 2 sec',
        details:
          'Accidents, surgeries, cancer treatments, and chronic illnesses create a constant, round-the-clock demand for blood transfusions worldwide.',
      },
      {
        id: 2,
        title: 'One Donation Saves Up to 3 Lives',
        badge: '3 lives saved per donation',
        details:
          'A single pint of whole blood can be separated into red blood cells, plasma, and platelets—each helping a different patient in need.',
      },
      {
        id: 3,
        title: 'No Artificial Substitute Exists',
        badge: '0 substitutes available',
        details:
          'Blood cannot be manufactured in a lab. Voluntary human donors are the only source of blood for patients who depend on transfusions.',
      },
      {
        id: 4,
        title: 'Blood Has a Short Shelf Life',
        badge: '42 days max shelf life',
        details:
          'Red blood cells expire after 42 days and platelets last only 5 days, which is why regular donations are essential to keep supplies stocked.',
      },
    ],
  },
  {
    id: 'eligibility',
    Icon: CheckCircle2,
    label: 'Eligibility',
    upperLabel: 'ELIGIBILITY',
    accentBg: '#059669',
    pillBg: '#ECFDF5',
    pillBorder: '#A7F3D0',
    pillText: '#047857',
    badgeBg: '#ECFDF5',
    badgeText: '#047857',
    facts: [
      {
        id: 1,
        title: 'Who Can Donate Blood?',
        badge: '18–65 years, ≥50 kg',
        details:
          'Most healthy adults aged 18 to 65 who weigh at least 50 kg and meet basic hemoglobin and wellness criteria are eligible to donate.',
      },
      {
        id: 2,
        title: 'Only 38% of People Are Eligible at Any Time',
        badge: '38% eligible globally',
        details:
          'Because medical conditions, travel, and age restrict eligibility, regular donations from healthy individuals are critical.',
      },
      {
        id: 3,
        title: 'Donation Frequency Limits',
        badge: 'Every 56 days for whole blood',
        details:
          'Whole blood donors can safely donate every 56 days (up to 6 times a year), giving the body plenty of time to replenish red blood cells.',
      },
      {
        id: 4,
        title: 'Temporary Deferrals',
        badge: 'Most deferrals are temporary',
        details:
          'Recent colds, tattoos, low iron, or travel may cause a brief pause, but most deferred donors can safely return once the waiting period ends.',
      },
    ],
  },
  {
    id: 'the-process',
    Icon: Stethoscope,
    label: 'The Process',
    upperLabel: 'THE PROCESS',
    accentBg: '#3B82F6',
    pillBg: '#EFF6FF',
    pillBorder: '#BFDBFE',
    pillText: '#1D4ED8',
    badgeBg: '#EFF6FF',
    badgeText: '#1D4ED8',
    facts: [
      {
        id: 1,
        title: 'The Donation Takes Just 8–10 Minutes',
        badge: '~1 hour total visit',
        details:
          'While registration, mini-physical, and post-donation refreshments take about an hour, the actual blood draw lasts only 8 to 10 minutes.',
      },
      {
        id: 2,
        title: 'Your Body Recovers Fast',
        badge: 'Plasma restored in 24 hrs',
        details:
          'Your body replaces the lost plasma volume within 24 hours and fully regenerates red blood cells within 4 to 6 weeks.',
      },
      {
        id: 3,
        title: 'Pre-Donation Health Screening',
        badge: 'Full screening before every draw',
        details:
          'Every donor receives a quick check of blood pressure, pulse, temperature, and hemoglobin levels to ensure donating is completely safe.',
      },
      {
        id: 4,
        title: 'Every Unit Is Tested',
        badge: '12+ tests per donation unit',
        details:
          'Each collected unit undergoes over a dozen laboratory tests for blood type and infectious diseases before reaching a hospital.',
      },
    ],
  },
  {
    id: 'blood-types',
    Icon: Droplet,
    label: 'Blood Types',
    upperLabel: 'BLOOD TYPES',
    accentBg: '#9333EA',
    pillBg: '#FAF5FF',
    pillBorder: '#E9D5FF',
    pillText: '#7E22CE',
    badgeBg: '#FAF5FF',
    badgeText: '#7E22CE',
    facts: [
      {
        id: 1,
        title: 'O-Negative Is the Universal Red Cell Donor',
        badge: 'Safe for any emergency patient',
        details:
          'O-negative red blood cells lack A, B, and Rh antigens, making them vital in trauma situations when a patient’s blood type is unknown.',
      },
      {
        id: 2,
        title: 'AB-Positive Is the Universal Plasma Donor',
        badge: 'Plasma matches all blood types',
        details:
          'AB plasma contains no A or B antibodies, so it can be safely transfused to patients of any blood group in emergencies.',
      },
      {
        id: 3,
        title: 'Eight Main Blood Groups Exist',
        badge: 'A, B, AB, O (+ and −)',
        details:
          'Blood types are determined by the ABO system and the Rh factor. Matching donor and recipient blood types prevents transfusion reactions.',
      },
      {
        id: 4,
        title: 'Rare Blood Types Need Dedicated Donors',
        badge: 'AB− is under 1% of population',
        details:
          'Because negative blood types like AB−, B−, and O− are much rarer, hospitals rely heavily on registered donors with these groups.',
      },
    ],
  },
  {
    id: 'global-impact',
    Icon: Globe,
    label: 'Global Impact',
    upperLabel: 'GLOBAL IMPACT',
    accentBg: '#EA580C',
    pillBg: '#FFF7ED',
    pillBorder: '#FED7AA',
    pillText: '#C2410C',
    badgeBg: '#FFF7ED',
    badgeText: '#C2410C',
    facts: [
      {
        id: 1,
        title: '117.4 Million Units Collected Annually',
        badge: '117.4M units per year',
        details:
          'According to the WHO, over 117 million blood donations are collected globally each year to support surgeries, maternal care, and trauma.',
      },
      {
        id: 2,
        title: 'Low-Income Countries Face Critical Shortages',
        badge: '10x disparity in collection rates',
        details:
          'High-income countries collect far more blood per 1,000 people than low-income regions, making local donor networks essential.',
      },
      {
        id: 3,
        title: 'Voluntary Donation Is Safest',
        badge: 'Voluntary = safest blood',
        details:
          'Regular, unpaid voluntary donors have the lowest rates of transfusion-transmissible infections compared to paid or replacement donors.',
      },
      {
        id: 4,
        title: 'Lions Club Drives Save Thousands',
        badge: '200+ countries, millions of units',
        details:
          'Lions Clubs International organizes thousands of community blood drives every year across 200+ countries to bridge local shortages.',
      },
    ],
  },
  {
    id: 'health-benefits',
    Icon: HeartPulse,
    label: 'Health Benefits',
    upperLabel: 'HEALTH BENEFITS',
    accentBg: '#0D9488',
    pillBg: '#F0FDFA',
    pillBorder: '#99F6E4',
    pillText: '#0F766E',
    badgeBg: '#F0FDFA',
    badgeText: '#0F766E',
    facts: [
      {
        id: 1,
        title: 'Free Health Check with Every Donation',
        badge: 'Free vitals check every visit',
        details:
          'Each visit includes complimentary checks of your blood pressure, pulse, temperature, and hemoglobin—helping spot issues early.',
      },
      {
        id: 2,
        title: 'May Reduce Iron Overload',
        badge: 'Reduces excess iron storage',
        details:
          'Regular blood donation helps maintain healthy iron levels, especially for individuals prone to storing excess iron.',
      },
      {
        id: 3,
        title: 'Psychological Benefits Are Real',
        badge: 'Proven mood improvement',
        details:
          'Altruistic acts like donating blood are linked to lower stress, improved emotional well-being, and a stronger sense of community.',
      },
      {
        id: 4,
        title: 'Stimulates Blood Cell Production',
        badge: 'New blood cell production triggered',
        details:
          'After donating, your bone marrow is stimulated to produce fresh, healthy red blood cells to replenish your circulation.',
      },
    ],
  },
];

export default function BloodDonationFactsScreen({
  onBack,
  onRegisterDonor,
  onNavigateFindDonors,
}: BloodDonationFactsScreenProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedFactId, setExpandedFactId] = useState<number | null>(null);

  const activeTopic = TOPICS[activeIndex];
  const ActiveTopicIcon = activeTopic.Icon;
  const prevTopic = activeIndex > 0 ? TOPICS[activeIndex - 1] : null;
  const nextTopic =
    activeIndex < TOPICS.length - 1 ? TOPICS[activeIndex + 1] : null;

  const handleSelectTopic = (index: number) => {
    setActiveIndex(index);
    setExpandedFactId(null);
  };

  const toggleFact = (factId: number) => {
    setExpandedFactId(prev => (prev === factId ? null : factId));
  };

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        nestedScrollEnabled
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Red Top Header */}
        <View className="bg-[#B5122B] px-5 pt-4 pb-6">
          {(onBack || onNavigateFindDonors) && (
            <View className="flex-row items-center justify-between mb-4">
              {onBack ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onBack}
                  className="flex-row items-center py-1"
                >
                  <ArrowLeft size={16} color="rgba(255, 255, 255, 0.9)" />
                  <Text className="text-white/90 text-sm font-semibold ml-1.5">
                    Back
                  </Text>
                </TouchableOpacity>
              ) : (
                <View />
              )}

              {onNavigateFindDonors && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={onNavigateFindDonors}
                  className="flex-row items-center bg-white/15 border border-white/25 px-3.5 py-2 rounded-xl"
                >
                  <Droplet size={14} color="#FFFFFF" fill="#FFFFFF" />
                  <Text className="text-white text-xs font-extrabold ml-1.5">
                    Find Blood Donors
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Header Title Row */}
          <View className="flex-row items-center mb-5">
            <View className="w-12 h-12 rounded-2xl bg-white/15 items-center justify-center mr-3.5">
              <Lightbulb size={24} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-extrabold text-white tracking-tight">
                Blood Donation Facts
              </Text>
              <Text className="text-sm text-white/85 mt-0.5">
                Evidence-based information that matters
              </Text>
            </View>
          </View>

          {/* 3 Header Stat Boxes */}
          <View className="flex-row gap-2.5">
            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">6</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                TOPICS
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">24</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1">
                FACTS
              </Text>
            </View>

            <View className="flex-1 bg-white/10 border border-white/15 rounded-2xl py-3.5 px-2 items-center">
              <Text className="text-xl font-extrabold text-white">100%</Text>
              <Text className="text-[10px] font-bold tracking-wider text-white/80 mt-1 text-center">
                EVIDENCE-BASED
              </Text>
            </View>
          </View>
        </View>

        {/* Scrollable Horizontal Topic Tabs */}
        <View className="bg-white border-b border-slate-100 py-3.5">
          <ScrollView
            horizontal
            nestedScrollEnabled
            directionalLockEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              alignItems: 'center',
            }}
          >
            {TOPICS.map((topic, index) => {
              const isActive = index === activeIndex;
              const TopicIcon = topic.Icon;
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.85}
                  onPress={() => handleSelectTopic(index)}
                  style={{
                    backgroundColor: isActive ? topic.accentBg : '#F8FAFC',
                    borderColor: isActive ? topic.accentBg : '#E2E8F0',
                    marginRight: index === TOPICS.length - 1 ? 0 : 10,
                  }}
                  className="flex-row items-center px-4 py-2.5 rounded-2xl border"
                >
                  <View className="mr-1.5">
                    <TopicIcon
                      size={15}
                      color={isActive ? '#FFFFFF' : topic.accentBg}
                    />
                  </View>
                  <Text
                    className={`text-sm font-bold ${
                      isActive ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    {topic.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Active Topic Content */}
        <View className="px-4 pt-5">
          {/* Active Topic Section Pill */}
          <View
            style={{
              backgroundColor: activeTopic.pillBg,
              borderColor: activeTopic.pillBorder,
            }}
            className="self-start flex-row items-center px-4 py-2 rounded-full border mb-4"
          >
            <View className="mr-2">
              <ActiveTopicIcon size={14} color={activeTopic.pillText} />
            </View>
            <Text
              style={{ color: activeTopic.pillText }}
              className="text-xs font-extrabold tracking-wide"
            >
              {activeTopic.upperLabel}
            </Text>
            <Text
              style={{ color: activeTopic.pillText }}
              className="text-xs font-medium opacity-75 ml-2"
            >
              · {activeTopic.facts.length} facts
            </Text>
          </View>

          {/* Fact Accordion Cards */}
          <View className="gap-3.5">
            {activeTopic.facts.map(fact => {
              const isExpanded = expandedFactId === fact.id;
              return (
                <TouchableOpacity
                  key={`${activeTopic.id}-${fact.id}`}
                  activeOpacity={0.85}
                  onPress={() => toggleFact(fact.id)}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100"
                >
                  <View className="flex-row items-start">
                    {/* Number Badge */}
                    <View
                      style={{ backgroundColor: activeTopic.accentBg }}
                      className="w-10 h-10 rounded-xl items-center justify-center mr-3.5 mt-0.5"
                    >
                      <Text className="text-base font-extrabold text-white">
                        {fact.id}
                      </Text>
                    </View>

                    {/* Title & Highlight Badge */}
                    <View className="flex-1 mr-2">
                      <Text className="text-base font-extrabold text-slate-900 leading-5">
                        {fact.title}
                      </Text>

                      <View
                        style={{ backgroundColor: activeTopic.badgeBg }}
                        className="self-start px-3 py-1 rounded-full mt-2"
                      >
                        <Text
                          style={{ color: activeTopic.badgeText }}
                          className="text-xs font-bold"
                        >
                          {fact.badge}
                        </Text>
                      </View>
                    </View>

                    {/* Expand/Collapse Chevron */}
                    <View className="pt-1">
                      {isExpanded ? (
                        <ChevronUp size={18} color="#94A3B8" />
                      ) : (
                        <ChevronDown size={18} color="#94A3B8" />
                      )}
                    </View>
                  </View>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <View className="mt-3.5 pt-3 border-t border-slate-100">
                      <Text className="text-sm text-slate-600 leading-5">
                        {fact.details}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Previous / Next Topic Buttons */}
          <View className="flex-row gap-3 mt-5">
            {prevTopic && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSelectTopic(activeIndex - 1)}
                className="flex-1 bg-white border border-slate-200 py-4 rounded-2xl flex-row items-center justify-center shadow-sm"
              >
                <ArrowLeft size={16} color="#334155" />
                <Text className="text-slate-700 text-sm font-extrabold ml-1.5">
                  {prevTopic.label}
                </Text>
              </TouchableOpacity>
            )}

            {nextTopic && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSelectTopic(activeIndex + 1)}
                style={{ backgroundColor: nextTopic.accentBg }}
                className="flex-1 py-4 rounded-2xl flex-row items-center justify-center shadow-sm"
              >
                <Text className="text-white text-sm font-extrabold mr-1.5">
                  {nextTopic.label}
                </Text>
                <ArrowRight size={16} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>

          {/* Bottom CTA Banner: Knowledge Is Power */}
          <View className="bg-[#C81935] rounded-3xl p-6 mt-6 items-center shadow-sm">
            <Text className="text-2xl font-extrabold text-white text-center">
              Knowledge Is Power
            </Text>
            <Text className="text-sm text-white/90 text-center leading-5 mt-2 mb-5 px-2">
              Now that you know the facts, take the next step — register as a
              donor and be part of the solution.
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onRegisterDonor}
              className="bg-white/20 border border-white/20 px-6 py-3.5 rounded-2xl flex-row items-center"
            >
              <Droplet size={16} color="#FFFFFF" fill="#FFFFFF" />
              <Text className="text-white text-sm font-extrabold ml-2">
                Every donation saves up to 3 lives
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}