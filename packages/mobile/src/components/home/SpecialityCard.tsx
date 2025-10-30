import React from "react";
import { TouchableOpacity, Text, View } from "react-native";
import { Icon } from "@/components/Icon";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";

interface SpecialityCardProps {
  id: string;
  name: string;
  icon: string;
  onPress?: () => void;
}

export const SpecialityCard: React.FC<SpecialityCardProps> = ({
  name,
  icon,
  onPress,
}) => {
  return (
    <TouchableOpacity
      onPress={() => {
        lightHaptic();
        onPress?.();
      }}
      className="items-center mr-6"
      activeOpacity={0.7}
    >
      {/* Icon Container */}
      <View className="bg-blue-50 rounded-full w-16 h-16 items-center justify-center">
        <Icon icon={icon} size={28} color={colors.primary} />
      </View>

      {/* Speciality Name */}
      <Text
        className="text-gray-900 text-xs font-medium mt-2 text-center"
        numberOfLines={2}
        style={{ width: 70 }}
      >
        {name}
      </Text>
    </TouchableOpacity>
  );
};
