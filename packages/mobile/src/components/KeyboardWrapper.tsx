import React from "react";
import { ViewProps } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { useAnimatedKeyboard } from "@/utils/useKeyboardAnimation";

const KeyboardWrapper: React.FC<ViewProps> = () => {
  const { height } = useAnimatedKeyboard();

  const animatedKeyboardPadding = useAnimatedStyle(() => {
    return {
      paddingBottom: withTiming(height.value),
    };
  });

  return (
    <Animated.View
      style={animatedKeyboardPadding}
      className="w-full bottom-0"
    />
  );
};

export default KeyboardWrapper;
