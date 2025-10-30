import { Text, TouchableOpacity, View, ViewProps } from "react-native";
import React, { memo } from "react";
import { Icon } from "@/components/Icon";

type HeaderProps = {
  close?: boolean;
  title?: string;
} & ViewProps;

const _Header = ({ title }: HeaderProps) => {
  return (
    <View>
      <View className="justify-center items-center flex-row">
        <Text className="text-center text-white text-xl font-bold">
          {title}
        </Text>
      </View>
    </View>
  );
};

type PageHeaderProps = {
  title: string;
  close?: boolean;
  onClose?: () => void;
} & ViewProps;

const _PageHeader = ({ title, close, onClose }: PageHeaderProps) => {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-start gap-2">
        <Text className="text-white text-2xl font-bold">{title}</Text>
      </View>

      {close && (
        <TouchableOpacity
          accessibilityRole="button"
          hitSlop={20}
          onPress={onClose}
        >
          <Icon name="arrow-left" size={24} color="white" icon={"cancel"} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export const Header = memo(_Header);
export const PageHeader = memo(_PageHeader);
