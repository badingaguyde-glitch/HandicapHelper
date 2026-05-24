import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import TTSService from '../services/TTSService';

export function useCamera() {
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const isFocused = useIsFocused();
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      setAppState(nextAppState);
    });
    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    async function checkPermission() {
      if (!hasPermission) {
        TTSService.speak("Autorisation de la caméra requise. Veuillez accepter.");
        const granted = await requestPermission();
        if (!granted) {
          TTSService.speak("Accès caméra refusé. Les fonctions de vision sont désactivées.");
        }
      }
    }
    checkPermission();
  }, [hasPermission]);

  const isActive = isFocused && appState === 'active';

  return {
    device,
    hasPermission,
    isActive
  };
}

