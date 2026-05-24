import { useState, useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useAccessibility() {
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState(false);
  const [highContrast, setHighContrast] = useState(true); // Par défaut vrai pour malvoyants

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(
      screenReaderEnabled => setIsScreenReaderEnabled(screenReaderEnabled)
    );

    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      screenReaderEnabled => setIsScreenReaderEnabled(screenReaderEnabled)
    );

    return () => {
      subscription.remove();
    };
  }, []);

  return {
    isScreenReaderEnabled,
    highContrast,
    setHighContrast
  };
}
