import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { triggerHaptic } from './HapticFeedback';

interface Props {
  onPress: () => void;
  isListening?: boolean;
}

export const VoiceCommandButton: React.FC<Props> = ({ onPress, isListening }) => {
  const handlePress = () => {
    triggerHaptic('impactHeavy');
    onPress();
  };

  return (
    <TouchableOpacity 
      style={[styles.button, isListening && styles.listening]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={isListening ? "Écoute en cours. Appuyez pour arrêter." : "Activer la commande vocale"}
      accessibilityHint="Double tapez pour dicter une commande"
    >
      <Text style={styles.text}>{isListening ? "ÉCOUTE..." : "MICRO"}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0000FF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    borderWidth: 4,
    borderColor: '#FFFFFF'
  },
  listening: {
    backgroundColor: '#FF0000',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
