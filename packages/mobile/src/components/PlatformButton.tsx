import { Icon } from "@/components/Icon";
import { TouchableOpacity, TouchableOpacityProps } from "react-native";

type PlatformButtonProps = {
  icon: string;
  onPress: () => void;
} & TouchableOpacityProps;

export const PlatformButton = ({
  icon,
  onPress,
  ...rest
}: PlatformButtonProps) => {
  return (
    <TouchableOpacity
      className="items-center justify-center bg-white p-5 border-[1px] border-gray/30 rounded-full"
      onPress={onPress}
      {...rest}
    >
      <Icon icon={icon} size={24} />
    </TouchableOpacity>
  );
};