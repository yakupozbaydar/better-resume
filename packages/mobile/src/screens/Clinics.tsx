import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic } from "@/utils/haptics";

export interface Clinic {
  id: string;
  name: string;
  address: string;
  distance: string;
  duration: string;
  rating: number;
  reviews: number;
  phone: string;
  specialties: string[];
  image?: string;
}

export const CLINICS: Clinic[] = [
  {
    id: "1",
    name: "ElevateDental Klinik",
    address: "Nişantaşı, Teşvikiye Cad. No:45, Şişli/İstanbul",
    distance: "1.5km",
    duration: "15 dk",
    rating: 4.8,
    reviews: 234,
    phone: "+90 212 555 0123",
    specialties: ["Ortodonti", "İmplant", "Estetik Diş"],
  },
  {
    id: "2",
    name: "DentaCare Ağız ve Diş Sağlığı",
    address: "Kadıköy, Bahariye Cad. No:78, Kadıköy/İstanbul",
    distance: "2.5km",
    duration: "20 dk",
    rating: 4.6,
    reviews: 189,
    phone: "+90 216 555 0456",
    specialties: ["Pedodonti", "Endodonti", "Ortodonti"],
  },
  {
    id: "3",
    name: "SmileCare Diş Kliniği",
    address: "Etiler, Nispetiye Cad. No:12, Beşiktaş/İstanbul",
    distance: "3.2km",
    duration: "25 dk",
    rating: 4.9,
    reviews: 312,
    phone: "+90 212 555 0789",
    specialties: ["Estetik Diş", "İmplant", "Ağız Cerrahisi"],
  },
  {
    id: "4",
    name: "Dental Clinic Plus",
    address: "Beyoğlu, İstiklal Cad. No:156, Beyoğlu/İstanbul",
    distance: "4.0km",
    duration: "30 dk",
    rating: 4.7,
    reviews: 156,
    phone: "+90 212 555 1234",
    specialties: ["Ortodonti", "Endodonti"],
  },
  {
    id: "5",
    name: "Dentaify Premium Klinik",
    address: "Bağdat Cad. No:289, Suadiye/İstanbul",
    distance: "5.5km",
    duration: "35 dk",
    rating: 4.9,
    reviews: 428,
    phone: "+90 216 555 5678",
    specialties: ["İmplant", "Estetik Diş", "Ağız Cerrahisi", "Ortodonti"],
  },
  {
    id: "6",
    name: "Oral Health Center",
    address: "Levent, Büyükdere Cad. No:201, Şişli/İstanbul",
    distance: "6.0km",
    duration: "40 dk",
    rating: 4.5,
    reviews: 98,
    phone: "+90 212 555 9012",
    specialties: ["Pedodonti", "Ortodonti"],
  },
];




export function Clinics() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredClinics = CLINICS.filter((clinic) =>
    clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    clinic.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50">
        <Text className="text-textPrimary text-2xl font-bold mb-4">Klinikler</Text>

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
        {filteredClinics.length === 0 ? (
          <View className="flex-1 items-center justify-center py-20">
            <Icon icon="building-office" size={64} color={colors.gray300} />
            <Text className="text-textSecondary text-lg mt-4">
              {searchQuery ? "Klinik bulunamadı" : "Henüz klinik eklenmemiş"}
            </Text>
            {searchQuery && (
              <Text className="text-textLight text-sm mt-2 text-center">
                Arama kriterlerinize uygun klinik bulunamadı
              </Text>
            )}
          </View>
        ) : (
          <>
            <Text className="text-textSecondary text-sm mb-3 mt-2">
              {filteredClinics.length} klinik bulundu
            </Text>
            {filteredClinics.map((clinic) => (
              <TouchableOpacity
                key={clinic.id}
                onPress={() => {
                  lightHaptic();
                  router.push(`/hospital-detail?id=${clinic.id}`);
                }}
                activeOpacity={0.7}
                className="bg-white rounded-2xl mb-4 p-4"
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
          </>
        )}
      </ScrollView>
    </View>
  );
}
