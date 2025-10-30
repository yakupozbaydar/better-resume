import { SplashScreen } from "expo-router";
import { useEffect } from "react";
import { useFonts } from "expo-font";

void SplashScreen.preventAutoHideAsync();

export const useAppFonts = () => {
  const [fontsLoaded, fontError] = useFonts({});

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  return [fontsLoaded, fontError] as const;
};
