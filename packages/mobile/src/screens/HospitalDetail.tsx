import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic, mediumHaptic } from "@/utils/haptics";
import { getClinicImage, getDoctorImage } from "@/utils/image";

// Mock data - gerçek uygulamada route params'tan gelecek
const hospitalData = {
  id: "1",
  name: "ElevateDental",
  rating: 4.8,
  reviews: 156,
  distance: "1.5km",
  duration: "15 min",
  address: "123 Medical Plaza, Downtown, New York, NY 10001",
  phone: "+1 234 567 8900",
  email: "info@elevatedental.com",
  website: "www.elevatedental.com",
  description: "ElevateDental is a premier dental care facility offering comprehensive dental services. Our team of experienced dentists and state-of-the-art equipment ensure the highest quality of care for all your dental needs.",
  services: [
    "Emergency Care",
    "Dental Cleaning",
    "Root Canal",
    "Teeth Whitening",
    "Orthodontics",
    "Cosmetic Dentistry",
    "Oral Surgery",
    "Pediatric Dentistry",
  ],
  facilities: [
    { icon: "ellipsis-vertical", name: "Free WiFi" },
    { icon: "clock", name: "Parking" },
    { icon: "ellipsis-vertical", name: "Insurance" },
    { icon: "clock", name: "24/7 Available" },
  ],
  workingHours: [
    { day: "Monday - Friday", hours: "08:00 - 20:00" },
    { day: "Saturday", hours: "09:00 - 18:00" },
    { day: "Sunday", hours: "10:00 - 16:00" },
  ],
  doctors: [
    {
      id: "1",
      name: "Dr. Jane Cooper",
      specialty: "Dentist",
      image: null,
    },
    {
      id: "2",
      name: "Dr. Robert Fox",
      specialty: "Orthodontist",
      image: null,
    },
    {
      id: "3",
      name: "Dr. Jacob Jones",
      specialty: "Oral Surgeon",
      image: null,
    },
  ],
};

export function HospitalDetail() {
  const insets = useSafeAreaInsets();

  const handleCall = () => {
    mediumHaptic();
    Linking.openURL(`tel:${hospitalData.phone}`);
  };

  const handleEmail = () => {
    lightHaptic();
    Linking.openURL(`mailto:${hospitalData.email}`);
  };

  const handleWebsite = () => {
    lightHaptic();
    Linking.openURL(`https://${hospitalData.website}`);
  };

  const handleDirections = () => {
    mediumHaptic();
    // Open maps app
    const url = `https://maps.google.com/?q=${encodeURIComponent(hospitalData.address)}`;
    Linking.openURL(url);
  };

  return (
    <View className="flex-1 bg-gray50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 bg-gray50 flex-row items-center justify-between">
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
        <TouchableOpacity
          onPress={() => {
            lightHaptic();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon icon="heart" size={24} color={colors.gray400} />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TABBAR_PADDING }}
      >
        {/* Image */}
        <View className="h-48 mx-6 rounded-2xl overflow-hidden">
          <Image
            source={{ uri: getClinicImage(hospitalData.id) }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
        </View>

        {/* Main Info */}
        <View className="px-6 mt-6">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1">
              <Text className="text-textPrimary text-2xl font-bold">
                {hospitalData.name}
              </Text>
              <View className="flex-row items-center mt-2">
                <Icon icon="star" size={16} color={colors.star} />
                <Text className="text-textPrimary text-base font-semibold ml-1">
                  {hospitalData.rating}
                </Text>
                <Text className="text-textSecondary text-sm ml-1">
                  ({hospitalData.reviews} reviews)
                </Text>
              </View>
            </View>
            <View className="bg-primaryLight rounded-full px-3 py-1.5">
              <Text className="text-primary text-sm font-semibold">
                {hospitalData.distance}
              </Text>
            </View>
          </View>

          {/* Location */}
          <View className="flex-row items-start mt-4">
            <Icon icon="map-pin" size={18} color={colors.primary} />
            <Text className="text-textSecondary text-sm ml-2 flex-1">
              {hospitalData.address}
            </Text>
          </View>

          <View className="flex-row items-center mt-2">
            <Icon icon="clock" size={18} color={colors.primary} />
            <Text className="text-textSecondary text-sm ml-2">
              {hospitalData.duration} drive
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mt-6">
            <TouchableOpacity
              onPress={handleCall}
              className="flex-1 bg-primary rounded-xl py-4 flex-row items-center justify-center"
              activeOpacity={0.7}
            >
              <Icon icon="phone" size={20} color="white" />
              <Text className="text-white text-base font-semibold ml-2">
                Call
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDirections}
              className="flex-1 bg-success rounded-xl py-4 flex-row items-center justify-center"
              activeOpacity={0.7}
            >
              <Icon icon="map" size={20} color="white" />
              <Text className="text-white text-base font-semibold ml-2">
                Directions
              </Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View className="mt-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              About
            </Text>
            <Text className="text-textSecondary text-base leading-6">
              {hospitalData.description}
            </Text>
          </View>

          {/* Services */}
          <View className="mt-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Services
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {hospitalData.services.map((service) => (
                <View
                  key={service}
                  className="bg-primaryLight rounded-full px-4 py-2"
                >
                  <Text className="text-primary text-sm font-medium">
                    {service}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Facilities */}
          <View className="mt-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Facilities
            </Text>
            <View className="flex-row flex-wrap justify-between">
              {hospitalData.facilities.map((facility, index) => (
                <View
                  key={facility.name}
                  className="bg-white rounded-2xl p-4 items-center mb-3"
                  style={{
                    width: "48%",
                    shadowColor: colors.gray900,
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                >
                  <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mb-2">
                    <Icon icon={facility.icon} size={20} color={colors.primary} />
                  </View>
                  <Text className="text-textPrimary text-xs font-medium text-center">
                    {facility.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Working Hours */}
          <View className="mt-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Working Hours
            </Text>
            <View className="bg-white rounded-2xl p-4">
              {hospitalData.workingHours.map((schedule, index) => (
                <View
                  key={index}
                  className={`flex-row items-center justify-between ${
                    index < hospitalData.workingHours.length - 1 ? "mb-3 pb-3 border-b border-gray100" : ""
                  }`}
                >
                  <Text className="text-textSecondary text-sm">
                    {schedule.day}
                  </Text>
                  <Text className="text-textPrimary text-sm font-semibold">
                    {schedule.hours}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Contact */}
          <View className="mt-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Contact Information
            </Text>
            <View className="bg-white rounded-2xl p-4">
              <TouchableOpacity
                onPress={handleCall}
                className="flex-row items-center mb-4 pb-4 border-b border-gray100"
                activeOpacity={0.7}
              >
                <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
                  <Icon icon="phone" size={18} color={colors.primary} />
                </View>
                <Text className="text-textPrimary text-sm flex-1">
                  {hospitalData.phone}
                </Text>
                <Icon icon="chevron-right" size={18} color={colors.gray400} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleEmail}
                className="flex-row items-center mb-4 pb-4 border-b border-gray100"
                activeOpacity={0.7}
              >
                <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
                  <Icon icon="envelope" size={18} color={colors.primary} />
                </View>
                <Text className="text-textPrimary text-sm flex-1">
                  {hospitalData.email}
                </Text>
                <Icon icon="chevron-right" size={18} color={colors.gray400} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleWebsite}
                className="flex-row items-center"
                activeOpacity={0.7}
              >
                <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mr-3">
                  <Icon icon="globe-alt" size={18} color={colors.primary} />
                </View>
                <Text className="text-textPrimary text-sm flex-1">
                  {hospitalData.website}
                </Text>
                <Icon icon="chevron-right" size={18} color={colors.gray400} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Doctors */}
          <View className="mt-8 mb-6">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Our Doctors
            </Text>
            {hospitalData.doctors.map((doctor) => (
              <TouchableOpacity
                key={doctor.id}
                onPress={() => {
                  lightHaptic();
                  // Navigate to doctor detail
                }}
                className="bg-white rounded-2xl p-4 mb-3 flex-row items-center"
                activeOpacity={0.7}
                style={{
                  shadowColor: colors.gray900,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              >
                <View className="w-12 h-12 rounded-full overflow-hidden bg-gray100 mr-3">
                  <Image
                    source={{ uri: getDoctorImage(doctor.id) }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-textPrimary text-base font-bold">
                    {doctor.name}
                  </Text>
                  <Text className="text-textSecondary text-sm">
                    {doctor.specialty}
                  </Text>
                </View>
                <Icon icon="chevron-right" size={20} color={colors.gray400} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action */}
      <View
        className="px-6 py-4 pb-8 bg-white"
        style={{
          shadowColor: colors.gray900,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            mediumHaptic();
            // Navigate to appointment booking
          }}
          className="bg-primary rounded-xl py-4 items-center"
          activeOpacity={0.7}
        >
          <Text className="text-white text-base font-bold">
            Book Appointment
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
