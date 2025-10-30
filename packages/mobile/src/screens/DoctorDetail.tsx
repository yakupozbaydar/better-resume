import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { TABBAR_PADDING } from "@/components/CustomTabBar";
import { lightHaptic, mediumHaptic } from "@/utils/haptics";
import { getDoctorImage, getClinicImage } from "@/utils/image";

// Mock data - gerçek uygulamada route params'tan gelecek
const doctorData = {
  id: "1",
  name: "Dr. Jane Cooper",
  specialty: "Orthodontist",
  rating: 4.9,
  reviews: 234,
  experience: 12,
  patients: "2,500+",
  description: "Dr. Jane Cooper is a highly experienced orthodontist with over 12 years of practice. She specializes in modern orthodontic treatments including Invisalign, braces, and jaw alignment. Dr. Cooper is known for her gentle approach and patient-centered care.",
  education: [
    {
      degree: "DDS - Doctor of Dental Surgery",
      institution: "Harvard School of Dental Medicine",
      year: "2008",
    },
    {
      degree: "MS - Orthodontics",
      institution: "Columbia University",
      year: "2011",
    },
  ],
  specializations: [
    "Invisalign",
    "Traditional Braces",
    "Jaw Alignment",
    "Pediatric Orthodontics",
    "Adult Orthodontics",
    "Retainers",
  ],
  hospitals: [
    {
      id: "1",
      name: "ElevateDental",
      address: "123 Medical Plaza, Downtown",
      type: "Primary Practice",
    },
    {
      id: "2",
      name: "City Dental Clinic",
      address: "456 Health Street, Midtown",
      type: "Consultant",
    },
  ],
  workingHours: [
    { day: "Monday - Thursday", hours: "09:00 - 18:00" },
    { day: "Friday", hours: "09:00 - 15:00" },
    { day: "Saturday", hours: "10:00 - 14:00" },
    { day: "Sunday", hours: "Closed" },
  ],
  phone: "+1 234 567 8900",
  email: "dr.cooper@elevatedental.com",
  reviews_list: [
    {
      id: "1",
      patientName: "Sarah Johnson",
      rating: 5,
      comment: "Dr. Cooper is amazing! She made my orthodontic treatment so comfortable and the results are perfect. Highly recommend!",
      date: "2 weeks ago",
    },
    {
      id: "2",
      patientName: "Michael Brown",
      rating: 5,
      comment: "Very professional and caring. Explained everything clearly and my Invisalign treatment went smoothly.",
      date: "1 month ago",
    },
    {
      id: "3",
      patientName: "Emily Davis",
      rating: 4,
      comment: "Great experience overall. Staff is friendly and the office is very clean and modern.",
      date: "2 months ago",
    },
  ],
};

export function DoctorDetail() {
  const insets = useSafeAreaInsets();

  const handleCall = () => {
    mediumHaptic();
    Linking.openURL(`tel:${doctorData.phone}`);
  };

  const handleEmail = () => {
    lightHaptic();
    Linking.openURL(`mailto:${doctorData.email}`);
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
        {/* Profile Section */}
        <View className="px-6">
          <View className="flex-row items-start mb-6">
            {/* Profile Image */}
            <View className="w-24 h-24 rounded-2xl overflow-hidden bg-gray200 mr-4">
              <Image
                source={{ uri: getDoctorImage(doctorData.id) }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            </View>

            {/* Basic Info */}
            <View className="flex-1">
              <Text className="text-textPrimary text-2xl font-bold mb-1">
                {doctorData.name}
              </Text>
              <Text className="text-primary text-base font-semibold mb-2">
                {doctorData.specialty}
              </Text>
              <View className="flex-row items-center">
                <Icon icon="star" size={16} color={colors.star} />
                <Text className="text-textPrimary text-base font-semibold ml-1">
                  {doctorData.rating}
                </Text>
                <Text className="text-textSecondary text-sm ml-1">
                  ({doctorData.reviews} reviews)
                </Text>
              </View>
            </View>
          </View>

          {/* Stats Cards */}
          <View className="flex-row gap-3 mb-8">
            <View
              className="flex-1 bg-white rounded-2xl p-4 items-center"
              style={{
                shadowColor: colors.gray900,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mb-2">
                <Icon icon="briefcase" size={20} color={colors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                {doctorData.experience}+
              </Text>
              <Text className="text-textSecondary text-xs">Years Exp.</Text>
            </View>

            <View
              className="flex-1 bg-white rounded-2xl p-4 items-center"
              style={{
                shadowColor: colors.gray900,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mb-2">
                <Icon icon="users" size={20} color={colors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                {doctorData.patients}
              </Text>
              <Text className="text-textSecondary text-xs">Patients</Text>
            </View>

            <View
              className="flex-1 bg-white rounded-2xl p-4 items-center"
              style={{
                shadowColor: colors.gray900,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <View className="w-10 h-10 rounded-full bg-primaryLight items-center justify-center mb-2">
                <Icon icon="star" size={20} color={colors.primary} />
              </View>
              <Text className="text-textPrimary text-lg font-bold">
                {doctorData.rating}
              </Text>
              <Text className="text-textSecondary text-xs">Rating</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mb-8">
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
              onPress={handleEmail}
              className="flex-1 bg-gray900 rounded-xl py-4 flex-row items-center justify-center"
              activeOpacity={0.7}
            >
              <Icon icon="mail" size={20} color="white" />
              <Text className="text-white text-base font-semibold ml-2">
                Message
              </Text>
            </TouchableOpacity>
          </View>

          {/* About */}
          <View className="mb-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              About
            </Text>
            <Text className="text-textSecondary text-base leading-6">
              {doctorData.description}
            </Text>
          </View>

          {/* Education */}
          <View className="mb-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Education
            </Text>
            <View className="bg-white rounded-2xl p-4">
              {doctorData.education.map((edu, index) => (
                <View
                  key={index}
                  className={`${
                    index < doctorData.education.length - 1
                      ? "mb-4 pb-4 border-b border-gray100"
                      : ""
                  }`}
                >
                  <Text className="text-textPrimary text-base font-bold mb-1">
                    {edu.degree}
                  </Text>
                  <Text className="text-textSecondary text-sm">
                    {edu.institution}
                  </Text>
                  <Text className="text-textLight text-xs mt-1">{edu.year}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Specializations */}
          <View className="mb-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Specializations
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {doctorData.specializations.map((spec) => (
                <View
                  key={spec}
                  className="bg-primaryLight rounded-full px-4 py-2"
                >
                  <Text className="text-primary text-sm font-medium">
                    {spec}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Working At */}
          <View className="mb-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Working At
            </Text>
            {doctorData.hospitals.map((hospital) => (
              <TouchableOpacity
                key={hospital.id}
                onPress={() => {
                  lightHaptic();
                  // Navigate to hospital detail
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
                <View className="w-12 h-12 rounded-full overflow-hidden bg-primaryLight mr-3">
                  <Image
                    source={{ uri: getClinicImage(hospital.id) }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-textPrimary text-base font-bold mb-1">
                    {hospital.name}
                  </Text>
                  <Text className="text-textSecondary text-sm">
                    {hospital.address}
                  </Text>
                  <View className="bg-primaryLight rounded-full px-3 py-1 self-start mt-1">
                    <Text className="text-primary text-xs font-medium">
                      {hospital.type}
                    </Text>
                  </View>
                </View>
                <Icon icon="chevron-right" size={20} color={colors.gray400} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Working Hours */}
          <View className="mb-8">
            <Text className="text-textPrimary text-lg font-bold mb-3">
              Working Hours
            </Text>
            <View className="bg-white rounded-2xl p-4">
              {doctorData.workingHours.map((schedule, index) => (
                <View
                  key={index}
                  className={`flex-row items-center justify-between ${
                    index < doctorData.workingHours.length - 1
                      ? "mb-3 pb-3 border-b border-gray100"
                      : ""
                  }`}
                >
                  <Text className="text-textSecondary text-sm">
                    {schedule.day}
                  </Text>
                  <Text
                    className={`text-sm font-semibold ${
                      schedule.hours === "Closed"
                        ? "text-error"
                        : "text-textPrimary"
                    }`}
                  >
                    {schedule.hours}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Patient Reviews */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-textPrimary text-lg font-bold">
                Patient Reviews
              </Text>
              <TouchableOpacity
                onPress={() => {
                  lightHaptic();
                  // Navigate to all reviews
                }}
              >
                <Text className="text-primary text-sm font-medium">
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            {doctorData.reviews_list.map((review) => (
              <View
                key={review.id}
                className="bg-white rounded-2xl p-4 mb-3"
                style={{
                  shadowColor: colors.gray900,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <Text className="text-textPrimary text-base font-bold mb-1">
                      {review.patientName}
                    </Text>
                    <View className="flex-row items-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Icon
                          key={i}
                          icon="star"
                          size={14}
                          color={i < review.rating ? colors.star : colors.gray300}
                        />
                      ))}
                      <Text className="text-textLight text-xs ml-2">
                        {review.date}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text className="text-textSecondary text-sm leading-5">
                  {review.comment}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action */}
      <View
        className="px-6 py-4 bg-white"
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
