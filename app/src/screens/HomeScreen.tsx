import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

export const HomeScreen = () => {
  const navigation = useNavigation<any>();

  const navigateTo = (screen: string, name: string) => {
    triggerHaptic('impactLight');
    TTSService.speak(`Ouverture de ${name}`);
    navigation.navigate(screen);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">Accueil HandicapHelper</Text>
      
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigateTo('OCR', 'Lecture de texte')}
        accessibilityRole="button"
        accessibilityLabel="Bouton Lecture de texte. Appuyez pour lire un document."
      >
        <Text style={styles.cardText}>Lire un texte (OCR)</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigateTo('Scene', 'Description de scène')}
        accessibilityRole="button"
        accessibilityLabel="Bouton Description de scène. Appuyez pour décrire ce qui est devant vous."
      >
        <Text style={styles.cardText}>Décrire la scène</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigateTo('Obstacle', "Détection d'obstacles")}
        accessibilityRole="button"
        accessibilityLabel="Bouton Détection d'obstacles. Appuyez pour vous guider lors de la marche."
      >
        <Text style={styles.cardText}>Détection d'obstacles</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigateTo('Communication', "Communication vocale")}
        accessibilityRole="button"
        accessibilityLabel="Bouton Communication vocale. Appuyez pour écrire un message à faire lire à voix haute."
      >
        <Text style={styles.cardText}>Communication vocale (Parler)</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigateTo('Settings', "Paramètres")}
        accessibilityRole="button"
        accessibilityLabel="Bouton Paramètres. Appuyez pour configurer l'application."
      >
        <Text style={styles.cardText}>Paramètres</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 30,
    marginTop: 20,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#333333',
    padding: 30,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#555555',
  },
  cardText: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: 'bold',
  }
});
