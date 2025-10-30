import * as Haptics from "expo-haptics";

export const lightHaptic = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

export const mediumHaptic = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
};

export const heavyHaptic = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
};

export const successHaptic = () => {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

export const warningHaptic = () => {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
};

export const errorHaptic = () => {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
};

export const selectionHaptic = () => {
  void Haptics.selectionAsync();
};
