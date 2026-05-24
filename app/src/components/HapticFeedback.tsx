import RNReactNativeHapticFeedback from "react-native-haptic-feedback";

const options = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

export const triggerHaptic = (type: "impactLight" | "impactMedium" | "impactHeavy" | "notificationSuccess" | "notificationWarning" | "notificationError" = "impactMedium") => {
  RNReactNativeHapticFeedback.trigger(type, options);
};

// Pas de composant React à proprement parler, juste un export de fonction utilitaire
// tel que demandé dans l'architecture
