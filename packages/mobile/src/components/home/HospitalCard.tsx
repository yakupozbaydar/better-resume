import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";
import { getClinicImage } from "@/utils/image";

interface HospitalCardProps {
  id: string;
  name: string;
  distance: string;
  duration: string;
  rating: number;
  image?: string;
  onPress?: () => void;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({
  id,
  name,
  distance,
  duration,
  rating,
  image,
  onPress,
}) => {
  return (
    <TouchableOpacity
      onPress={() => {
        lightHaptic();
        if (onPress) {
          onPress();
        } else {
          router.push("/hospital-detail");
        }
      }}
      className="bg-white rounded-2xl overflow-hidden mr-4"
      style={{
        width: 200,
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
      activeOpacity={0.7}
    >
      {/* Hospital Image */}
      <View className="h-32">
        <Image
          source={{ uri: image || getClinicImage(id) }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={200}
        />
      </View>

      {/* Rating Badge */}
      <View className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 flex-row items-center shadow-sm">
        <Icon icon="star" size={12} color={colors.star} />
        <Text className="text-textPrimary text-xs font-semibold ml-1">
          {rating.toFixed(1)}
        </Text>
      </View>

      {/* Hospital Info */}
      <View className="p-3">
        <Text className="text-textPrimary text-sm font-bold" numberOfLines={1}>
          {name}
        </Text>
        <View className="flex-row items-center mt-2">
          <Icon icon="map-pin" size={12} color={colors.primary} />
          <Text className="text-textSecondary text-xs ml-1">
            {duration} • {distance}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
