import { ParamListBase, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { DependencyList, useEffect } from "react";
import { BackHandler } from "react-native";

export function useGoBackHandler<
  ParamList extends ParamListBase,
  RouteName extends keyof ParamList & string,
>(onGoBackCallback: () => boolean | null | undefined, deps?: DependencyList) {
  const navigation =
    useNavigation<NativeStackNavigationProp<ParamList, RouteName>>();

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", onGoBackCallback);

    return () => {
      subscription.remove();
    };
  }, [navigation, onGoBackCallback, deps]);
}
