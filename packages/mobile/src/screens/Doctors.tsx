import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { DoctorCard } from "@/components/home/DoctorCard";
import { lightHaptic } from "@/utils/haptics";
import { DOCTORS, SPECIALTIES } from "@/screens/Home";

export function Doctors() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  const specialties = ["Tümü", ...SPECIALTIES.map((s) => s.name)];

  const filteredDoctors = DOCTORS.filter((doctor) => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = !selectedSpecialty || selectedSpecialty === "Tümü" || doctor.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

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
          <Text className="text-textPrimary text-2xl font-bold">Diş Hekimleri</Text>
        </View>

        {/* Search Bar */}
        <View className="bg-gray100 rounded-xl px-4 py-3 flex-row items-center mb-4">
          <Icon icon="search" size={20} color={colors.gray400} />
          <TextInput
            className="flex-1 ml-3 text-textPrimary text-base"
            placeholder="Diş hekimi ara..."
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
              <Icon icon="x" size={20} color={colors.gray400} />
            </TouchableOpacity>
          )}
        </View>

        {/* Specialty Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row"
          contentContainerStyle={{ gap: 8 }}
        >
          {specialties.map((specialty) => {
            const isSelected = selectedSpecialty === specialty || (specialty === "Tümü" && !selectedSpecialty);

            return (
              <TouchableOpacity
                key={specialty}
                onPress={() => {
                  lightHaptic();
                  setSelectedSpecialty(specialty === "Tümü" ? null : specialty);
                }}
                activeOpacity={0.7}
                className={`
                  px-4 py-2 rounded-full
                  ${isSelected ? "bg-primary" : "bg-white"}
                `}
                style={{
                  shadowColor: colors.gray900,
                  shadowOffset: {
                    width: 0,
                    height: 1,
                  },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              >
                <Text className={`
                  text-sm font-semibold
                  ${isSelected ? "text-white" : "text-gray700"}
                `}>
                  {specialty}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        <Text className="text-textSecondary text-sm mb-4">
          {filteredDoctors.length} diş hekimi bulundu
        </Text>

        {filteredDoctors.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            id={doctor.id}
            name={doctor.name}
            specialty={doctor.specialty}
            rating={doctor.rating}
            reviews={doctor.reviews}
            isProfessional={doctor.isProfessional}
          />
        ))}
      </ScrollView>
    </View>
  );
}
