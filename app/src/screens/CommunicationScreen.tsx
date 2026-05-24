import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import TTSService from '../services/TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

export const CommunicationScreen = () => {
  const [text, setText] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const isFocused = useIsFocused();

  // Focus automatique du clavier à l'arrivée
  useEffect(() => {
    if (isFocused) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isFocused]);

  // Écouter la fin de la lecture pour rouvrir le clavier
  useEffect(() => {
    const unsubscribe = TTSService.registerSpeechFinishListener(() => {
      setIsPlaying(false);
      // Réouvrir le clavier automatiquement
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleSpeak = () => {
    if (!text.trim()) return;
    
    setIsPlaying(true);
    triggerHaptic('impactMedium');
    
    // Fermer le clavier pendant la lecture
    Keyboard.dismiss();
    
    // Lire le texte à voix haute
    TTSService.speak(text, 'high');
    
    // Vider l'input de texte pour le prochain message
    setText('');
  };

  const handleStop = () => {
    triggerHaptic('notificationWarning');
    TTSService.stop();
    setIsPlaying(false);
    
    // Réouvrir le clavier immédiatement
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.inner}>
          <Text style={styles.header} accessibilityRole="header">
            Communication Vocale
          </Text>
          <Text style={styles.subtitle}>
            Saisissez un message. Le téléphone le lira à voix haute pour vos interlocuteurs.
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Écrivez votre message ici..."
              placeholderTextColor="#888"
              multiline
              value={text}
              onChangeText={setText}
              onSubmitEditing={handleSpeak}
              blurOnSubmit={true}
              accessibilityLabel="Zone de saisie du message à lire à voix haute"
              accessibilityHint="Double-tapez pour commencer à écrire, puis utilisez le bouton en dessous pour lancer la lecture."
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.speakButton,
                (!text.trim() && !isPlaying) && styles.disabledButton,
              ]}
              onPress={handleSpeak}
              disabled={!text.trim()}
              accessibilityRole="button"
              accessibilityLabel="Bouton Lire à voix haute"
              accessibilityHint="Lit le message saisi pour communiquer avec vos interlocuteurs."
            >
              <Text style={styles.buttonText}>Lire le message</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.stopButton,
                !isPlaying && styles.hiddenButton,
              ]}
              onPress={handleStop}
              accessibilityRole="button"
              accessibilityLabel="Bouton Arrêter la lecture"
              accessibilityHint="Interrompt immédiatement la lecture vocale en cours."
            >
              <Text style={styles.buttonText}>Arrêter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#AAAAAA',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  inputContainer: {
    width: '100%',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#333333',
    padding: 16,
    minHeight: 150,
    marginBottom: 24,
  },
  input: {
    color: '#FFFFFF',
    fontSize: 20,
    textAlignVertical: 'top',
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  speakButton: {
    backgroundColor: '#007AFF',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  disabledButton: {
    backgroundColor: '#555555',
    opacity: 0.5,
  },
  hiddenButton: {
    opacity: 0,
    height: 0,
    paddingVertical: 0,
    overflow: 'hidden',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
