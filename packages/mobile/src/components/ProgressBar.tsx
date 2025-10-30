import React, { useEffect } from "react";
import { ViewProps } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/style/colors";

type Props = {
  progressPercent: number;
  barColor?: string;
  processTime?: number;
} & ViewProps;

export const ProgressBar = ({
  progressPercent,
  barColor,
  processTime,
  style,
  ...rest
}: Props) => {
  const progressValue = useSharedValue(0);

  const progressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressValue.value}%`,
    };
  });

  useEffect(() => {
    if (processTime) {
      progressValue.value = withTiming(100, {
        duration: processTime,
      });
      return;
    }
    progressValue.value = withTiming(progressPercent, {
      duration: 400,
    });
  }, [processTime, progressPercent, progressValue]);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.gray,
          height: 4,
          borderRadius: 2,
          overflow: "hidden",
        },
        style,
      ]}
      {...rest}
    >
      <Animated.View
        style={[
          progressStyle,
          {
            position: "absolute",
            height: "100%",
            backgroundColor: barColor || colors.blue,
            borderRadius: 2,
          },
        ]}
      />
    </Animated.View>
  );
};
