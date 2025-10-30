import { Redirect } from "expo-router";
import { observer } from "@legendapp/state/react";
import { authState$ } from "@/store/auth.state";

export default observer(function RootStack() {
  const isAuthenticated = authState$.isAuthenticated.get();

  // Redirect based on authentication status
  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  // Show template home screen with debug mode and component showcase
  return <Redirect href="/template-home" />;
});
