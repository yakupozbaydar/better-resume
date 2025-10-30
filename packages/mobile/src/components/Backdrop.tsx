import React from "react";
import { Keyboard, Pressable } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";

import { BottomSheetDefaultBackdropProps } from "@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types";
import { BlurView } from "expo-blur";
import { addOpacityToHex, colors } from "@/style/colors";
import { modalState$ } from "@/store/modal";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = BottomSheetDefaultBackdropProps & {
  onPress: () => void;
};

export const Backdrop = ({ style, onPress, animatedIndex }: Props) => {
  const onTouchBackdrop = () => {
    Keyboard.dismiss();
    onPress();
  };

  const containerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(animatedIndex.value, [-1, 0], [0, 0.5], "clamp"),
    };
  });

  const blurIntensity = useDerivedValue(() => {
    return interpolate(animatedIndex.value, [-1, 0], [0, 4], "clamp");
  }, [animatedIndex]);

  const modalId = modalState$.id.get();
  if (!modalId) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.duration(100)}
      exiting={FadeOut.duration(100)}
      className={"flex-1 absolute top-0 left-0 right-0 bottom-0"}
    >
      <BlurView
        intensity={blurIntensity.value}
        tint="systemMaterialDark"
        className="absolute w-full h-full"
      />
      <AnimatedPressable
        onPress={onTouchBackdrop}
        style={[
          style,
          {
            backgroundColor: addOpacityToHex(colors.dark, 0.5),
          },
          containerAnimatedStyle,
        ]}
      />
    </Animated.View>
  );
};
