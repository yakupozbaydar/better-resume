import React, { memo } from "react";
import {
  ActivityIndicator,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Text } from "./Text";
import { tw } from "@/style/tw";

type Props = {
  title: string;
  variant?: "primary" | "white";
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  textClassName?: string;
  loading?: boolean;
} & TouchableOpacityProps;

const buttonVariants = {
  primary: tw`bg-blue`,
  white: tw`bg-white`,
  disabled: tw`opacity-50`,
};

const textVariants = {
  primary: tw`text-white font-medium`,
  white: tw`text-black font-medium`,
};

const _Button = ({
  title,
  disabled,
  rightElement,
  leftElement,
  textClassName,
  variant = "primary",
  onPress,
  loading,
  ...rest
}: Props) => {
  const containerClassNames = [
    tw`p-4 rounded-full flex-row items-center justify-center`,
    buttonVariants[variant],
    disabled && buttonVariants.disabled,
  ].join(" ");

  const textClassNames = [
    tw`text-base text-center`,
    textVariants[variant],
    textClassName,
  ].join(" ");

  const onClick: TouchableOpacityProps["onPress"] = (e) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(e);
  };

  return (
    <TouchableOpacity
      className={containerClassNames}
      disabled={disabled}
      onPress={onClick}
      {...rest}
    >
      {leftElement}
      {loading ? (
        <ActivityIndicator />
      ) : (
        <Text className={textClassNames}>{title}</Text>
      )}
      {rightElement}
    </TouchableOpacity>
  );
};

export const Button = memo(_Button);
