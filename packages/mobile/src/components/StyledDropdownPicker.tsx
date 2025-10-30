import React from "react";
import { View, Text, ViewStyle, TextStyle } from "react-native";
import DropDownPicker from "@react-native-picker/picker";
import {
  Control,
  Controller,
  FieldError,
  FieldPath,
  FieldValues,
} from "react-hook-form";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

interface DropdownItem {
  label: string;
  value: string;
}

interface StyledDropdownPickerProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  // React Hook Form props
  control: Control<TFieldValues>;
  name: TName;

  // UI props
  label?: string;
  error?: FieldError;
  containerClassName?: string;
  zIndex?: number;

  // DropdownPicker state props
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  items: DropdownItem[];

  // Required setValue function from react-hook-form
  setValue: (name: TName, value: any, options?: any) => void;
  trigger?: (name: TName) => void;

  // Optional props
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  multiple?: boolean;

  // Style overrides
  style?: ViewStyle;
  textStyle?: TextStyle;
  dropDownContainerStyle?: ViewStyle;
}

export const StyledDropdownPicker = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  error,
  containerClassName = "mb-6",
  zIndex = 1000,
  open,
  setOpen,
  items,
  setValue,
  trigger,
  placeholder,
  searchable = false,
  searchPlaceholder,
  disabled = false,
  multiple = false,
  style,
  textStyle,
  dropDownContainerStyle,
}: StyledDropdownPickerProps<TFieldValues, TName>) => {
  const defaultStyle: ViewStyle = {
    backgroundColor: disabled ? "#334155" : "#1E293B",
    borderColor: error ? "#EF4444" : "#475569",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 56,
    ...style,
  };

  const defaultTextStyle: TextStyle = {
    fontSize: 16,
    color: "#F1F5F9",
    ...textStyle,
  };

  const defaultDropDownContainerStyle: ViewStyle = {
    backgroundColor: "#1E293B",
    borderColor: "#475569",
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 4,
    maxHeight: 200,
    ...dropDownContainerStyle,
  };

  return (
    <View className={containerClassName} style={{ zIndex }}>
      {label && (
        <Text className="text-slate-300 text-sm font-medium mb-2">{label}</Text>
      )}

      {/* <Controller
        control={control}
        name={name}
        render={({ field: { value } }) => (
          <DropDownPicker
            open={open}
            value={value}
            items={items}
            setOpen={setOpen}
            setValue={(callback) => {
              const newValue =
                typeof callback === "function" ? callback(value) : callback;
              setValue(name, newValue);
              if (trigger) {
                void trigger(name);
              }
            }}
            placeholder={placeholder}
            searchable={searchable}
            searchPlaceholder={searchPlaceholder}
            disabled={disabled}
            multiple={multiple}
            style={defaultStyle}
            textStyle={defaultTextStyle}
            dropDownContainerStyle={defaultDropDownContainerStyle}
            listItemContainerStyle={{
              paddingVertical: 12,
              paddingHorizontal: 16,
            }}
            selectedItemContainerStyle={{
              backgroundColor: "#334155",
            }}
            selectedItemLabelStyle={{
              color: "#00B4D8",
              fontWeight: "600",
            }}
            ArrowDownIconComponent={() => (
              <Ionicons name="chevron-down" size={20} color="#94A3B8" />
            )}
            ArrowUpIconComponent={() => (
              <Ionicons name="chevron-up" size={20} color="#94A3B8" />
            )}
            TickIconComponent={() => (
              <Ionicons name="checkmark" size={20} color="#00B4D8" />
            )}
            searchTextInputStyle={{
              borderColor: "#475569",
              color: "#F1F5F9",
            }}
            searchContainerStyle={{
              borderBottomColor: "#475569",
            }}
          />
        )}
      /> */}

      {error && (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          layout={LinearTransition}
        >
          <Text className="text-red-500 text-sm mt-1">{error.message}</Text>
        </Animated.View>
      )}
    </View>
  );
};
