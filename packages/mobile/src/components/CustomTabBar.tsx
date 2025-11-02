import { View, TouchableOpacity, Text, Platform } from "react-native";
import React from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { Icon } from "./Icon";
import { addOpacityToHex, colors } from "@/style/colors";
import { t } from "@/lang";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { lightHaptic } from "@/utils/haptics";

const TABBAR_HEIGHT = 70;
const TABBAR_MARGIN_BOTTOM = 10;
export const TABBAR_PADDING = TABBAR_HEIGHT + TABBAR_MARGIN_BOTTOM + (Platform.OS === "ios" ? 10 : 0);

interface TabItemProps {
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({
  label,
  icon,
  isActive,
  onPress,
}) => {
  const pressed = useSharedValue(false);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSpring(isActive ? 1 : 1, {
      damping: 15,
      stiffness: 150,
    });
  }, [isActive]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: pressed.value
            ? withTiming(0.95, { duration: 100 })
            : withSpring(scale.value, { damping: 15, stiffness: 150 }),
        },
      ],
    };
  });

  const handlePress = () => {
    lightHaptic();
    onPress();
  };

  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={handlePress}
      className="flex-1 items-center justify-center py-3"
      onPressIn={() => {
        pressed.value = true;
      }}
      onPressOut={() => {
        pressed.value = false;
      }}
      activeOpacity={1}
    >
      <Animated.View className="items-center" style={animatedStyle}>
        <Icon
          icon={icon}
          size={24}
          color={isActive ? colors.white : colors.primaryDark}
        />
        <Text
          className={`text-[10px] mt-1.5 ${
            isActive ? "text-white font-bold" : "text-textLight font-medium"
          }`}
          style={{
            color: isActive ? colors.white : colors.primaryDark,
          }}
        >
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};


export const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { bottom } = useSafeAreaInsets();

  const getTabIcon = (routeName: string) => {
    switch (routeName) {
      case "index":
        return "home";
      case "jobs":
        return "briefcase";
      case "cv":
        return "document-text";
      case "applications":
        return "check-circle";
      case "profile":
        return "cog-6-tooth";
      default:
        return "home";
    }
  };

  const getTabLabel = (routeName: string) => {
    switch (routeName) {
      case "index":
        return "Ana Sayfa";
      case "jobs":
        return "İşler";
      case "cv":
        return "CV";
      case "applications":
        return "Başvurular";
      case "profile":
        return "Profil";
      default:
        return routeName;
    }
  };

  return (
    <View
      style={{
        position: "absolute",
        bottom: bottom,
        left: 0,
        right: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: "85%",
          height: TABBAR_HEIGHT,
          borderRadius: 25,
          overflow: "hidden",
          backgroundColor: addOpacityToHex(colors.primary, 0.9),
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.06,
          shadowRadius: 12,
        }}
      >
        <BlurView intensity={Platform.OS === "ios" ? 10 : 24} tint="light" className="flex-1 w-full">
          <View className="flex-row h-full items-center px-2">
            {state.routes.map((route: any, index: number) => {
              const label = getTabLabel(route.name);
              const icon = getTabIcon(route.name);
              const isFocused = state.index === index;

              const onPress = () => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name, route.params);
                }
              };

              return (
                <TabItem
                  key={route.key}
                  label={label}
                  icon={icon}
                  isActive={isFocused}
                  onPress={onPress}
                />
              );
            })}
          </View>
        </BlurView>
      </View>
    </View>
  );
};
