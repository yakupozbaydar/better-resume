import React from "react";
import { View, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import { colors } from "@/style/colors";
import { lightHaptic } from "@/utils/haptics";

interface SliderProps {
  value: number;
  minimumValue: number;
  maximumValue: number;
  step?: number;
  onValueChange: (value: number) => void;
  onSlidingComplete?: () => void;
  disabled?: boolean;
}

const TRACK_HEIGHT = 6;
const THUMB_SIZE = 32;

export const Slider: React.FC<SliderProps> = ({
  value,
  minimumValue,
  maximumValue,
  step = 1,
  onValueChange,
  onSlidingComplete,
  disabled = false,
}) => {
  const [trackWidth, setTrackWidth] = React.useState(0);
  const lastHapticValue = useSharedValue(value);
  const isActive = useSharedValue(false);
  const startPosition = useSharedValue(0);

  // Calculate position from value
  const getPositionFromValue = (val: number) => {
    "worklet";
    const percentage = (val - minimumValue) / (maximumValue - minimumValue);
    return percentage * trackWidth;
  };

  // Calculate value from position
  const getValueFromPosition = (pos: number) => {
    "worklet";
    const percentage = Math.max(0, Math.min(1, pos / trackWidth));
    const rawValue = minimumValue + percentage * (maximumValue - minimumValue);
    const steppedValue = Math.round(rawValue / step) * step;
    return Math.max(minimumValue, Math.min(maximumValue, steppedValue));
  };

  const translateX = useSharedValue(getPositionFromValue(value));

  // Update position when value changes externally
  React.useEffect(() => {
    translateX.value = withSpring(getPositionFromValue(value), {
      damping: 20,
      stiffness: 200,
    });
  }, [value, trackWidth]);

  const triggerHaptic = (val: number) => {
    "worklet";
    if (Math.abs(val - lastHapticValue.value) >= step) {
      runOnJS(lightHaptic)();
      lastHapticValue.value = val;
    }
  };

  const gesture = Gesture.Pan()
    .enabled(!disabled)
    .onStart(() => {
      isActive.value = true;
      startPosition.value = translateX.value;
      runOnJS(lightHaptic)();
    })
    .onUpdate((event) => {
      const newPosition = Math.max(0, Math.min(trackWidth, startPosition.value + event.translationX));
      translateX.value = newPosition;

      const newValue = getValueFromPosition(newPosition);
      runOnJS(onValueChange)(newValue);
      triggerHaptic(newValue);
    })
    .onEnd(() => {
      isActive.value = false;
      const finalValue = getValueFromPosition(translateX.value);
      const finalPosition = getPositionFromValue(finalValue);

      translateX.value = withSpring(finalPosition, {
        damping: 20,
        stiffness: 200,
      });

      if (onSlidingComplete) {
        runOnJS(onSlidingComplete)();
      }
    })
    .onFinalize(() => {
      isActive.value = false;
    });

  const thumbAnimatedStyle = useAnimatedStyle(() => {
    const scale = isActive.value ? 1.15 : 1;

    return {
      transform: [
        { translateX: translateX.value },
        { scale: withSpring(scale, { damping: 15, stiffness: 300 }) },
      ],
    };
  });

  const activeTrackAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: translateX.value,
    };
  });

  return (
    <View style={styles.container}>
      <View
        style={styles.trackContainer}
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          setTrackWidth(width);
        }}
      >
        {/* Background Track */}
        <View style={styles.track} />

        {/* Active Track */}
        <Animated.View style={[styles.activeTrack, activeTrackAnimatedStyle]} />

        {/* Thumb */}
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.thumbContainer, thumbAnimatedStyle]}>
            <View style={styles.thumb}>
              <View style={styles.thumbInner} />
            </View>
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  trackContainer: {
    height: THUMB_SIZE,
    justifyContent: "center",
  },
  track: {
    height: TRACK_HEIGHT,
    backgroundColor: colors.gray200,
    borderRadius: TRACK_HEIGHT / 2,
  },
  activeTrack: {
    position: "absolute",
    height: TRACK_HEIGHT,
    backgroundColor: colors.primary,
    borderRadius: TRACK_HEIGHT / 2,
  },
  thumbContainer: {
    position: "absolute",
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    marginLeft: -THUMB_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  thumbInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
});
