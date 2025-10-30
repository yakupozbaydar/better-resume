import { enableReactNativeComponents } from "@legendapp/state/config/enableReactNativeComponents";
import { enableReactTracking } from "@legendapp/state/config/enableReactTracking";
import { ObservablePersistMMKV } from "@legendapp/state/persist-plugins/mmkv";
import { configureObservableSync } from "@legendapp/state/sync";

configureObservableSync({
  persist: {
    mmkv: {
      id: "app-state",
      encryptionKey: 'dentaify-state',
    },
    plugin: ObservablePersistMMKV,
  },
});

enableReactTracking({
  auto: true,
});

enableReactNativeComponents();
