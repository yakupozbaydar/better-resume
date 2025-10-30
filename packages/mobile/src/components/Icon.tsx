import React from "react";
import IcoMoon, { IconProps } from "react-icomoon";
import { Svg, Path, SvgProps } from "react-native-svg";
import iconSet from "@/../assets/icons.json";

export type HexaIconProps = Omit<IconProps, "style"> & {
  style?: SvgProps["style"];
};

const _Icon = ({
  icon,
  style,
  width = 0,
  height = 0,
  ...rest
}: HexaIconProps) => {
  return (
    <IcoMoon
      icon={icon}
      iconSet={iconSet}
      native
      SvgComponent={Svg}
      PathComponent={Path}
      width={width}
      height={height}
      style={style as IconProps["style"]}
      color="black"
      {...rest}
    />
  );
};

export const Icon = React.memo(_Icon);
