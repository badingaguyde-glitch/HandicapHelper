import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { CameraView } from '../components/CameraView';
import { AudioGuidance } from '../components/AudioGuidance';
import ObstacleDetectionService from '../services/ObstacleDetectionService';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

export const ObstacleDetectionScreen = () => {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    ObstacleDetectionService.loadModel();
    return () => {
      ObstacleDetectionService.setActive(false);
    };
  }, []);

  const toggleDetection = () => {
    const newState = !isActive;
    setIsActive(newState);
    ObstacleDetectionService.setActive(newState);
    triggerHaptic(newState ? 'notificationSuccess' : 'notificationWarning');
  };

  return (
    <View style={styles.container}>
      <CameraView mode="obstacle" />
      <AudioGuidance active={isActive} />
      
      <TouchableOpacity 
        style={[styles.toggleButton, isActive ? styles.buttonActive : styles.buttonInactive]} 
        onPress={toggleDetection}
        accessibilityRole="button"
        accessibilityLabel={isActive ? "Arrêter la détection d'obstacles" : "Démarrer la détection d'obstacles"}
      >
        <Text style={styles.buttonText}>{isActive ? "ARRÊTER" : "DÉMARRER"}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  toggleButton: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 5,
  },
  buttonActive: {
    backgroundColor: '#FF3B30', // Rouge
  },
  buttonInactive: {
    backgroundColor: '#34C759', // Vert
  },
  buttonText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  }
});
