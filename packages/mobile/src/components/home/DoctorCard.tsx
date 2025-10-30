import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";
import { getDoctorImage } from "@/utils/image";

interface DoctorCardProps {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  image?: string;
  isProfessional?: boolean;
  onPress?: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({
  id,
  name,
  specialty,
  rating,
  reviews,
  image,
  isProfessional = false,
  onPress,
  onFavoritePress,
  isFavorite = false,
}) => {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={() => {
        lightHaptic();
        if (onPress) {
          onPress();
        } else {
          router.push("/doctor-detail");
        }
      }}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3"
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View className="flex-row">
        {/* Doctor Image */}
        <View className="rounded-2xl w-24 h-24 overflow-hidden bg-gray100">
          <Image
            source={{ uri: image || getDoctorImage(id) }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
        </View>

        {/* Doctor Info */}
        <View className="flex-1 ml-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              {isProfessional && (
                <View className="flex-row items-center mb-1">
                  <Icon icon="check-circle" size={14} color={colors.blue} />
                  <Text className="text-xs text-blue font-medium ml-1">
                    Professional Doctor
                  </Text>
                </View>
              )}
              <Text className="text-dark text-base font-bold" numberOfLines={1}>
                {name}
              </Text>
              <Text className="text-textSecondary text-sm mt-0.5">
                {specialty}
              </Text>
            </View>

            {/* Favorite Button */}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={(e) => {
                e.stopPropagation();
                lightHaptic();
                onFavoritePress?.();
              }}
              className="ml-2 p-1"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Icon
                icon={isFavorite ? "heart" : "heart"}
                size={20}
                color={isFavorite ? colors.red : colors.gray}
              />
            </TouchableOpacity>
          </View>

          {/* Rating */}
          <View className="flex-row items-center mt-2">
            <Icon icon="star" size={14} color={colors.gray} />
            <Text className="text-textPrimary text-sm font-semibold ml-1">
              {rating.toFixed(1)}
            </Text>
            <Text className="text-textLight text-xs ml-2">
              {reviews} Reviews
            </Text>
          </View>
        </View>
      </View>

      {/* Make Appointment Button */}
      <View className="bg-primaryLight rounded-xl py-3 mt-4 items-center">
        <Text className="text-primary text-sm font-semibold">
          Make Appointment
        </Text>
      </View>
    </TouchableOpacity>
  );
};
