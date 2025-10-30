import { TouchableOpacity, TouchableOpacityProps } from "react-native";
import React from "react";
import { router } from "expo-router";
import { Icon } from "@/components/Icon";

type BackButtonProps = {} & TouchableOpacityProps;

const BackButton = ({ ...rest }: BackButtonProps) => {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={() => {
        router.back();
      }}
      hitSlop={10}
      className="bg-slate-300 p-1 items-center justify-center rounded-full"
      {...rest}
    >
      <Icon icon="chevron-left" size={24} color="black" />
    </TouchableOpacity>
  );
};

export default BackButton;
