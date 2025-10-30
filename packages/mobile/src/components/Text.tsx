import { Text as RNText, TextProps } from "react-native";
import React from "react";

export const Text = ({ children, ...props }: TextProps) => {
  return (
    <RNText className="text-white font-manrope text-base" {...props}>
      {children}
    </RNText>
  );
};
