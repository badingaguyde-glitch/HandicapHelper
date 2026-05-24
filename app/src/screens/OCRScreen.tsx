import React, { useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { CameraView } from '../components/CameraView';
import { VoiceCommandButton } from '../components/VoiceCommandButton';
import { useVoiceCommands } from '../hooks/useVoiceCommands';
import OCRService from '../services/OCRService';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';
import { Camera } from 'react-native-vision-camera';

export const OCRScreen = () => {
  const cameraRef = useRef<Camera>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCommand = (command: string) => {
    if (command === 'LIRE_TEXTE') {
      takeAndProcessPhoto();
    }
  };

  const { startListening, stopListening } = useVoiceCommands(handleCommand);

  const takeAndProcessPhoto = async () => {
    if (cameraRef.current && !isProcessing) {
      setIsProcessing(true);
      triggerHaptic('impactMedium');
      TTSService.speak("Analyse en cours, veuillez patienter.");
      try {
        const photo = await cameraRef.current.takePhoto({
          flash: 'off',
        });
        
        await OCRService.recognizeText(`file://${photo.path}`);
      } catch (e) {
        console.error(e);
        TTSService.speak("Erreur lors de la capture.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} mode="ocr" />
      
      {/* Bouton manuel occupant tout l'écran en mode invisible pour faciliter le clic malvoyant */}
      <TouchableOpacity 
        style={styles.fullScreenButton} 
        onPress={takeAndProcessPhoto}
        accessibilityRole="button"
        accessibilityLabel="Prendre une photo pour lire le texte. Touchez n'importe où sur l'écran."
      />

      <VoiceCommandButton onPress={startListening} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullScreenButton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    zIndex: 1, // Au dessus de la caméra, en dessous du bouton vocal
  }
});
