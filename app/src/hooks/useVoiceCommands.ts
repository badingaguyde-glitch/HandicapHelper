import { useEffect } from 'react';
import VoiceService, { VoiceCommand } from '../services/VoiceService';

export function useVoiceCommands(onCommand: (command: VoiceCommand) => void) {
  useEffect(() => {
    VoiceService.setCallback(onCommand);
    return () => {
      VoiceService.setCallback(() => {});
    };
  }, [onCommand]);

  const startListening = () => {
    VoiceService.startListening();
  };

  const stopListening = () => {
    VoiceService.stopListening();
  };

  return { startListening, stopListening };
}
