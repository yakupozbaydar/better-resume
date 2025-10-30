import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";
import { CLINICS } from "@/screens/Clinics";

export function Hospitals() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredHospitals = CLINICS.filter((clinic) =>
    clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    clinic.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity
            onPress={() => {
              lightHaptic();
              router.back();
            }}
            className="mr-4"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon icon="chevron-left" size={24} color={colors.gray900} />
          </TouchableOpacity>
          <Text className="text-textPrimary text-2xl font-bold">Yakındaki Klinikler</Text>
        </View>

        {/* Search Bar */}
        <View className="bg-gray100 rounded-xl px-4 py-3 flex-row items-center">
          <Icon icon="search" size={20} color={colors.gray400} />
          <TextInput
            className="flex-1 ml-3 text-textPrimary text-base"
            placeholder="Klinik ara..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                setSearchQuery("");
              }}
            >
              <Icon icon="x-circle" size={20} color={colors.gray400} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        <Text className="text-textSecondary text-sm mb-4">
          {filteredHospitals.length} klinik bulundu
        </Text>

        {filteredHospitals.map((clinic) => (
          <TouchableOpacity
            key={clinic.id}
            onPress={() => {
              lightHaptic();
              router.push(`/hospital-detail?id=${clinic.id}`);
            }}
            activeOpacity={0.7}
            className="bg-white rounded-2xl p-4 mb-4"
            style={{
              shadowColor: colors.gray900,
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.08,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            {/* Header - Name & Rating */}
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-3">
                <Text className="text-textPrimary font-bold text-lg mb-1">
                  {clinic.name}
                </Text>
                <View className="flex-row items-center">
                  <Icon icon="star" size={14} color={colors.warning} />
                  <Text className="text-textPrimary font-semibold text-sm ml-1">
                    {clinic.rating}
                  </Text>
                  <Text className="text-textSecondary text-sm ml-1">
                    ({clinic.reviews} değerlendirme)
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  lightHaptic();
                }}
                className="w-10 h-10 rounded-full bg-gray50 items-center justify-center"
              >
                <Icon icon="heart" size={20} color={colors.gray400} />
              </TouchableOpacity>
            </View>

            {/* Address */}
            <View className="flex-row items-start mb-3">
              <Icon icon="map-pin" size={16} color={colors.primary} />
              <Text className="text-textSecondary text-sm ml-2 flex-1">
                {clinic.address}
              </Text>
            </View>

            {/* Distance & Duration */}
            <View className="flex-row items-center mb-3">
              <View className="flex-row items-center bg-primaryLight rounded-full px-3 py-1.5 mr-2">
                <Icon icon="map" size={14} color={colors.primary} />
                <Text className="text-primary text-xs font-medium ml-1">
                  {clinic.distance}
                </Text>
              </View>
              <View className="flex-row items-center bg-gray50 rounded-full px-3 py-1.5">
                <Icon icon="clock" size={14} color={colors.gray600} />
                <Text className="text-gray600 text-xs font-medium ml-1">
                  {clinic.duration}
                </Text>
              </View>
            </View>

            {/* Specialties */}
            <View className="flex-row flex-wrap mb-3">
              {clinic.specialties.slice(0, 3).map((specialty, index) => (
                <View
                  key={index}
                  className="bg-gray50 rounded-lg px-3 py-1.5 mr-2 mb-2"
                >
                  <Text className="text-textSecondary text-xs font-medium">
                    {specialty}
                  </Text>
                </View>
              ))}
              {clinic.specialties.length > 3 && (
                <View className="bg-gray50 rounded-lg px-3 py-1.5 mb-2">
                  <Text className="text-primary text-xs font-medium">
                    +{clinic.specialties.length - 3} daha
                  </Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View className="flex-row items-center pt-3 border-t border-gray100">
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  lightHaptic();
                }}
                className="flex-1 flex-row items-center justify-center py-2.5 mr-2"
              >
                <Icon icon="phone" size={18} color={colors.primary} />
                <Text className="text-primary text-sm font-semibold ml-2">
                  Ara
                </Text>
              </TouchableOpacity>
              <View className="w-px h-6 bg-gray100" />
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  lightHaptic();
                }}
                className="flex-1 flex-row items-center justify-center py-2.5 ml-2"
              >
                <Icon icon="calendar" size={18} color={colors.primary} />
                <Text className="text-primary text-sm font-semibold ml-2">
                  Randevu
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
