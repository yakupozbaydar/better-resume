import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from "react-native-reanimated";

// Skeleton için temel component
const SkeletonBase: React.FC<{ width: number | string; height: number; borderRadius?: number }> = ({
  width,
  height,
  borderRadius = 8,
}) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(opacity.value, [0.3, 1], [0.3, 0.6]),
  }));

  return (
    <View style={{ width: width as any, height, borderRadius, overflow: "hidden" }}>
      <Animated.View
        style={[
          {
            width: "100%",
            height: "100%",
            backgroundColor: "#E5E7EB",
            borderRadius,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
};

// Hospital Card Skeleton
export const HospitalCardSkeleton: React.FC = () => {
  return (
    <View
      className="bg-white rounded-2xl overflow-hidden mr-4"
      style={{
        width: 200,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <SkeletonBase width="100%" height={128} borderRadius={0} />
      <View className="p-3">
        <SkeletonBase width="80%" height={16} borderRadius={4} />
        <View className="mt-2">
          <SkeletonBase width="60%" height={12} borderRadius={4} />
        </View>
      </View>
    </View>
  );
};

// Doctor Card Skeleton
export const DoctorCardSkeleton: React.FC = () => {
  return (
    <View
      className="bg-white rounded-2xl p-4 mb-3"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View className="flex-row">
        <SkeletonBase width={96} height={96} borderRadius={16} />
        <View className="flex-1 ml-4">
          <SkeletonBase width="70%" height={16} borderRadius={4} />
          <View className="mt-2">
            <SkeletonBase width="50%" height={14} borderRadius={4} />
          </View>
          <View className="mt-2">
            <SkeletonBase width="40%" height={12} borderRadius={4} />
          </View>
        </View>
      </View>
      <View className="mt-4">
        <SkeletonBase width="100%" height={44} borderRadius={12} />
      </View>
    </View>
  );
};

// Upcoming Appointment Card Skeleton
export const UpcomingAppointmentCardSkeleton: React.FC = () => {
  return (
    <View
      className="bg-gray-200 rounded-2xl p-4"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <SkeletonBase width={48} height={48} borderRadius={24} />
          <View className="ml-3 flex-1">
            <SkeletonBase width="60%" height={16} borderRadius={4} />
            <View className="mt-2">
              <SkeletonBase width="40%" height={14} borderRadius={4} />
            </View>
          </View>
        </View>
        <SkeletonBase width={40} height={40} borderRadius={20} />
      </View>
      <View className="flex-row items-center mt-4 space-x-4">
        <SkeletonBase width="45%" height={14} borderRadius={4} />
        <SkeletonBase width="45%" height={14} borderRadius={4} />
      </View>
    </View>
  );
};

// Speciality Card Skeleton
export const SpecialityCardSkeleton: React.FC = () => {
  return (
    <View className="items-center mr-4">
      <SkeletonBase width={80} height={80} borderRadius={16} />
      <View className="mt-2">
        <SkeletonBase width={60} height={12} borderRadius={4} />
      </View>
    </View>
  );
};

// Appointment Card Skeleton (for appointments screen)
export const AppointmentCardSkeleton: React.FC = () => {
  return (
    <View className="bg-white p-4 rounded-2xl mb-3 shadow-sm">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <SkeletonBase width="70%" height={20} borderRadius={4} />
          <View className="mt-2">
            <SkeletonBase width="50%" height={14} borderRadius={4} />
          </View>
          <View className="mt-3">
            <SkeletonBase width="60%" height={14} borderRadius={4} />
          </View>
          <View className="mt-1">
            <SkeletonBase width="40%" height={14} borderRadius={4} />
          </View>
        </View>
        <SkeletonBase width={80} height={28} borderRadius={14} />
      </View>
    </View>
  );
};

