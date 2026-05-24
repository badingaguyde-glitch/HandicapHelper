import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView } from '../components/CameraView';
import { VoiceCommandButton } from '../components/VoiceCommandButton';
import { useVoiceCommands } from '../hooks/useVoiceCommands';
import SceneDescriptionService from '../services/SceneDescriptionService';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

export const SceneDescriptionScreen = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    SceneDescriptionService.loadModel();
  }, []);

  const handleCommand = (command: string) => {
    if (command === 'DECRIRE_SCENE') {
      analyzeScene();
    }
  };

  const { startListening } = useVoiceCommands(handleCommand);

  const analyzeScene = async () => {
    if (!isProcessing) {
      setIsProcessing(true);
      triggerHaptic('impactMedium');
      TTSService.speak("Analyse de la scène en cours.");
      
      try {
        // En réalité, on devrait capturer une frame ici ou utiliser le frame processor
        // Mock de l'inférence pour la démo
        const mockFrameData = new Float32Array(300 * 300 * 3);
        await SceneDescriptionService.describeScene(mockFrameData);
      } catch (e) {
        console.error(e);
        TTSService.speak("Erreur d'analyse.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <CameraView mode="scene" />
      
      <TouchableOpacity 
        style={styles.fullScreenButton} 
        onPress={analyzeScene}
        accessibilityRole="button"
        accessibilityLabel="Décrire la scène. Touchez n'importe où sur l'écran."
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
    zIndex: 1,
  }
});
