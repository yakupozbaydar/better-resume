import "@/store/setup";

import { observer } from "@legendapp/state/react";
import { router } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";

import KeyboardWrapper from "@/components/KeyboardWrapper";
import { useAppFonts } from "@/utils/useAppFonts";
import { AppModalProvider } from "@/components/AppModal";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DatePickerModal } from "@/components/modals/DatePickerModal";
import { queryClient } from "@/services/query-client";
import { QueryClientProvider } from "@tanstack/react-query";
import { createNavigationContainerRef } from "@react-navigation/native";
import { useAuthCallback } from "@/hooks/useAuth";
import { SystemBars } from "react-native-edge-to-edge";

export const navigationContainerRef = createNavigationContainerRef();

export default observer(function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();

  // Register auth callbacks
  useAuthCallback("onLogin", () => {
    console.log("[RootLayout] User logged in, redirecting to home");
    router.replace("/(tabs)");
  });

  useAuthCallback("onLogout", () => {
    console.log("[RootLayout] User logged out, redirecting to welcome");
    router.replace("/auth/welcome");
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SystemBars style="auto" />
      <KeyboardProvider statusBarTranslucent>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider className="flex-1 bg-colors-dark">
            <AppModalProvider>
              <Stack screenOptions={{ headerShown: false }} />

              {/* Modals */}
              <DatePickerModal />
            </AppModalProvider>
            <KeyboardWrapper />
          </SafeAreaProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
});
