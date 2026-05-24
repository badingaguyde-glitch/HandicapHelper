import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

export const SettingsScreen = () => {
  const [highContrast, setHighContrast] = useState(true);
  const [voiceSpeed, setVoiceSpeed] = useState(0.5);

  const toggleContrast = () => {
    const newVal = !highContrast;
    setHighContrast(newVal);
    triggerHaptic('impactLight');
    TTSService.speak(newVal ? "Contraste élevé activé" : "Contraste élevé désactivé");
  };

  const changeSpeed = (speed: number) => {
    setVoiceSpeed(speed);
    TTSService.setRate(speed);
    triggerHaptic('impactLight');
    TTSService.speak("Vitesse modifiée");
  };

  return (
    <View style={[styles.container, highContrast ? styles.containerHighContrast : {}]}>
      <Text style={[styles.title, highContrast ? styles.textHighContrast : {}]} accessibilityRole="header">
        Paramètres
      </Text>

      <View style={styles.settingRow}>
        <Text style={[styles.settingLabel, highContrast ? styles.textHighContrast : {}]}>Contraste Élevé</Text>
        <Switch 
          value={highContrast} 
          onValueChange={toggleContrast} 
          accessibilityLabel="Activer ou désactiver le contraste élevé"
        />
      </View>

      <View style={styles.settingBlock}>
        <Text style={[styles.settingLabel, highContrast ? styles.textHighContrast : {}]}>Vitesse Vocale</Text>
        <View style={styles.speedControls}>
          <TouchableOpacity 
            style={styles.speedButton} 
            onPress={() => changeSpeed(0.3)}
            accessibilityLabel="Vitesse lente"
          >
            <Text style={styles.speedText}>Lent</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.speedButton} 
            onPress={() => changeSpeed(0.5)}
            accessibilityLabel="Vitesse normale"
          >
            <Text style={styles.speedText}>Normal</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.speedButton} 
            onPress={() => changeSpeed(0.8)}
            accessibilityLabel="Vitesse rapide"
          >
            <Text style={styles.speedText}>Rapide</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F0F0F0',
  },
  containerHighContrast: {
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 40,
    marginTop: 20,
  },
  textHighContrast: {
    color: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#CCC',
  },
  settingBlock: {
    paddingVertical: 20,
  },
  settingLabel: {
    fontSize: 20,
    fontWeight: '600',
  },
  speedControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  speedButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  speedText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
