import React, { useRef, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  ViewProps,
} from "react-native";
import Animated, {
  withTiming,
  useAnimatedStyle,
} from "react-native-reanimated";
import { addOpacityToHex, colors } from "@/style/colors";
import { Icon } from "@/components/Icon";

const ACTIVE_BORDER_COLOR = colors.blue;
const INACTIVE_BORDER_COLOR = addOpacityToHex(colors.dark, 0.1);
const ERROR_BORDER_COLOR = colors.red;

type LabeledInputProps = {
  label: string;
  inputProps?: TextInputProps;
  rightElement?: React.ReactNode;
  password?: boolean;
  hasError?: boolean;
} & ViewProps;

export const LabeledInput = ({
  label,
  inputProps,
  rightElement,
  password,
  hasError,
  ...rest
}: LabeledInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(!password);
  const ref = useRef<TextInput>(null);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      borderColor: withTiming(
        hasError
          ? ERROR_BORDER_COLOR
          : isFocused
            ? ACTIVE_BORDER_COLOR
            : INACTIVE_BORDER_COLOR,
        {
          duration: 200,
        },
      ),
    };
  }, [isFocused, hasError]);

  return (
    <Pressable
      className="rounded-lg"
      style={rest.style}
      onPress={() => {
        ref.current?.focus();
      }}
      {...rest}
    >
      <Text className="text-black pb-2 font-medium">{label}</Text>

      <Animated.View
        className="w-full border-[1px] rounded-lg flex-row items-center justify-between p-4"
        style={animatedStyle}
      >
        <TextInput
          ref={ref}
          accessibilityLabel="Text input field"
          placeholderTextColor="black/30"
          className={`text-base text-black rounded-lg leading-5 w-[80%]`}
          secureTextEntry={!showPassword}
          {...inputProps}
          onFocus={(event) => {
            setIsFocused(true);
            inputProps?.onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            inputProps?.onBlur?.(event);
          }}
        />

        {hasError && (
          <Icon
            icon="alert-circle"
            size={20}
            color={ERROR_BORDER_COLOR}
            className="mr-2"
          />
        )}

        {password && !hasError && (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setShowPassword(!showPassword);
            }}
          >
            <Icon
              icon={showPassword ? "eye" : "eye-off"}
              size={20}
              color="black"
            />
          </TouchableOpacity>
        )}
        {rightElement && rightElement}
      </Animated.View>
    </Pressable>
  );
};
