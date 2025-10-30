import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic, mediumHaptic } from "@/utils/haptics";

interface UpcomingAppointmentCardProps {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  doctorImage?: string;
  onCallPress?: () => void;
  onPress?: () => void;
}

export const UpcomingAppointmentCard: React.FC<
  UpcomingAppointmentCardProps
> = ({
  doctorName,
  specialty,
  date,
  time,
  doctorImage,
  onCallPress,
  onPress,
}) => {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={() => {
        lightHaptic();
        onPress?.();
      }}
      className="rounded-2xl p-4"
      style={{
        backgroundColor: colors.primary,
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
      }}
      activeOpacity={0.8}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          {/* Doctor Image */}
          <View className="bg-white rounded-full w-12 h-12 items-center justify-center overflow-hidden">
            <Image
              source={{ uri: "https://picsum.photos/200/300" }}
              className="w-full h-full"
            />
            <Icon icon="user" size={24} color={colors.gray400} />
          </View>

          {/* Doctor Info */}
          <View className="ml-3 flex-1">
            <Text className="text-white text-base font-bold" numberOfLines={1}>
              {doctorName}
            </Text>
            <Text className="text-light text-sm" numberOfLines={1}>
              {specialty}
            </Text>
          </View>
        </View>

        {/* Call Button */}
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => {
            mediumHaptic();
            onCallPress?.();
          }}
          className="bg-white rounded-full w-10 h-10 items-center justify-center ml-2"
          activeOpacity={0.7}
        >
          <Icon icon="phone" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Date & Time */}
      <View className="flex-row items-center mt-4">
        <View className="flex-row items-center flex-1">
          <Icon icon="calendar" size={16} color="white" />
          <Text className="text-white text-sm ml-2">{date}</Text>
        </View>

        <View className="flex-row items-center flex-1">
          <Icon icon="clock" size={16} color="white" />
          <Text className="text-white text-sm ml-2">{time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
