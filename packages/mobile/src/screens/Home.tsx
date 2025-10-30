import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { DoctorCard } from "@/components/home/DoctorCard";
import { HospitalCard } from "@/components/home/HospitalCard";
import { SpecialityCard } from "@/components/home/SpecialityCard";
import { UpcomingAppointmentCard } from "@/components/home/UpcomingAppointmentCard";
import { lightHaptic } from "@/utils/haptics";

export interface Specialty {
  id: string;
  name: string;
  icon: string;
  description: string;
  doctors: number;
}

export const SPECIALTIES: Specialty[] = [
  {
    id: "1",
    name: "Ortodonti",
    icon: "face-smile",
    description: "Diş teli ve çene düzensizlikleri tedavisi",
    doctors: 24,
  },
  {
    id: "2",
    name: "İmplant",
    icon: "bolt",
    description: "Diş implantları ve protez uygulamaları",
    doctors: 18,
  },
  {
    id: "3",
    name: "Estetik Diş",
    icon: "star",
    description: "Diş beyazlatma ve estetik uygulamalar",
    doctors: 32,
  },
  {
    id: "4",
    name: "Ağız Cerrahisi",
    icon: "beaker",
    description: "20 yaş dişi ve cerrahi müdahaleler",
    doctors: 15,
  },
  {
    id: "5",
    name: "Pedodonti",
    icon: "heart",
    description: "Çocuk diş hekimliği ve süt dişleri",
    doctors: 28,
  },
  {
    id: "6",
    name: "Endodonti",
    icon: "cog",
    description: "Kanal tedavisi ve diş kökü sorunları",
    doctors: 20,
  },
];


export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  isProfessional: boolean;
}

export const DOCTORS: Doctor[] = [
  {
    id: "1",
    name: "Dr. Ayşe Yılmaz",
    specialty: "Ortodonti",
    rating: 4.9,
    reviews: 127,
    isProfessional: true,
  },
  {
    id: "2",
    name: "Dr. Mehmet Demir",
    specialty: "İmplant",
    rating: 4.8,
    reviews: 98,
    isProfessional: true,
  },
  {
    id: "3",
    name: "Dr. Zeynep Kaya",
    specialty: "Estetik Diş",
    rating: 4.9,
    reviews: 156,
    isProfessional: true,
  },
  {
    id: "4",
    name: "Dr. Ahmet Şahin",
    specialty: "Ağız Cerrahisi",
    rating: 4.7,
    reviews: 84,
    isProfessional: true,
  },
  {
    id: "5",
    name: "Dr. Elif Öztürk",
    specialty: "Pedodonti",
    rating: 4.9,
    reviews: 142,
    isProfessional: true,
  },
  {
    id: "6",
    name: "Dr. Can Arslan",
    specialty: "Endodonti",
    rating: 4.8,
    reviews: 103,
    isProfessional: true,
  },
  {
    id: "7",
    name: "Dr. Selin Aydın",
    specialty: "Ortodonti",
    rating: 4.8,
    reviews: 91,
    isProfessional: true,
  },
  {
    id: "8",
    name: "Dr. Burak Çelik",
    specialty: "İmplant",
    rating: 4.7,
    reviews: 76,
    isProfessional: true,
  },
  {
    id: "9",
    name: "Dr. Deniz Koç",
    specialty: "Estetik Diş",
    rating: 4.9,
    reviews: 134,
    isProfessional: true,
  },
  {
    id: "10",
    name: "Dr. Emre Yıldız",
    specialty: "Endodonti",
    rating: 4.6,
    reviews: 68,
    isProfessional: true,
  },
];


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

export function Home() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const location = "İstanbul, Türkiye";

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 bg-gray50">
        {/* Location & Notification */}
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-textSecondary text-xs mb-1">Location</Text>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                lightHaptic();
              }}
            >
              <Icon icon="map-pin" size={16} color={colors.primary} />
              <Text className="text-textPrimary text-sm font-semibold ml-2">
                {location}
              </Text>
              <Icon icon="chevron-down" size={16} color={colors.gray400} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            className="relative"
            onPress={() => {
              lightHaptic();
              router.push("/notifications");
            }}
          >
            <View className="bg-gray100 rounded-full w-10 h-10 items-center justify-center">
              <Icon icon="bell" size={20} color={colors.gray700} />
            </View>
            <View className="absolute top-0 right-0 bg-error rounded-full w-2 h-2" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center">
          <View className="flex-1 bg-gray100 rounded-xl px-4 py-3 flex-row items-center">
            <Icon icon="magnifying-glass" size={20} color={colors.darkBg} />
            <TextInput
              className="flex-1 ml-3 text-textPrimary text-sm"
              placeholder="Search"
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            className="bg-primary rounded-xl w-12 h-12 items-center justify-center ml-3"
            onPress={() => {
              lightHaptic();
            }}
          >
            <Icon icon="chevron-right" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        {/* Upcoming Schedule */}
        <View className="px-5 mt-5">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center">
              <Text className="text-textPrimary text-lg font-bold">
                Upcoming Schedule
              </Text>
              <View className="bg-primary rounded-full w-5 h-5 items-center justify-center ml-2">
                <Text className="text-white text-xs font-bold">3</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                router.push("/(tabs)/appointments");
              }}
            >
              <Text className="text-primary text-sm font-medium">See All</Text>
            </TouchableOpacity>
          </View>

          <UpcomingAppointmentCard
            id="1"
            doctorName="Dr. Alana Rueter"
            specialty="Dentist Consultation"
            date="Monday, 26 July"
            time="09:00 - 10:00"
          />
        </View>

        {/* Doctor Speciality */}
        <View className="mt-6">
          <View className="px-5 flex-row items-center justify-between mb-4">
            <Text className="text-textPrimary text-lg font-bold">
              Diş Hekimliği Türleri
            </Text>
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                router.push("/specialties");
              }}
            >
              <Text className="text-primary text-sm font-medium">See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={SPECIALTIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <SpecialityCard
                id={item.id}
                name={item.name}
                icon={item.icon}
              />
            )}
          />
        </View>

        {/* Nearby Hospitals */}
        <View className="mt-6">
          <View className="px-5 flex-row items-center justify-between mb-4">
            <Text className="text-textPrimary text-lg font-bold">
              Nearby Hospitals
            </Text>
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                router.push("/hospitals");
              }}
            >
              <Text className="text-primary text-sm font-medium">See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={CLINICS.slice(0, 3)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <HospitalCard
                id={item.id}
                name={item.name}
                distance={item.distance}
                duration={item.duration}
                rating={item.rating}
              />
            )}
          />
        </View>

        {/* Top Specialist */}
        <View className="mt-6 px-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-textPrimary text-lg font-bold">
              Popüler Diş Hekimleri
            </Text>
            <TouchableOpacity
              onPress={() => {
                lightHaptic();
                router.push("/doctors");
              }}
            >
              <Text className="text-primary text-sm font-medium">Tümünü Gör</Text>
            </TouchableOpacity>
          </View>

          {DOCTORS.slice(0, 3).map((doctor) => (
            <DoctorCard
              key={doctor.id}
              id={doctor.id}
              name={doctor.name}
              specialty={doctor.specialty}
              rating={doctor.rating}
              reviews={doctor.reviews}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
