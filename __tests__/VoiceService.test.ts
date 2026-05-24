import VoiceService from '../app/src/services/VoiceService';
import Voice from '@react-native-voice/voice';
import TTSService from '../app/src/services/TTSService';

jest.mock('@react-native-voice/voice', () => ({
  start: jest.fn(),
  stop: jest.fn(),
  onSpeechResults: jest.fn(),
  onSpeechError: jest.fn(),
  onSpeechEnd: jest.fn(),
}));

jest.mock('../app/src/services/TTSService', () => ({
  speak: jest.fn(),
}));

describe('VoiceService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devrait démarrer l\'écoute', async () => {
    await VoiceService.startListening();
    expect(Voice.start).toHaveBeenCalledWith('fr-FR');
    expect(TTSService.speak).toHaveBeenCalledWith("J'écoute.");
  });

  it('devrait parser correctement la commande de lecture de texte', () => {
    const callback = jest.fn();
    VoiceService.setCallback(callback);

    // Simuler l'événement
    // @ts-ignore (accès privé pour le test)
    VoiceService.onSpeechResults({ value: ['lire le texte'] });

    expect(callback).toHaveBeenCalledWith('LIRE_TEXTE');
  });

  it('devrait parser correctement la commande de description', () => {
    const callback = jest.fn();
    VoiceService.setCallback(callback);

    // Simuler l'événement
    // @ts-ignore
    VoiceService.onSpeechResults({ value: ['décrire la scène'] });

    expect(callback).toHaveBeenCalledWith('DECRIRE_SCENE');
  });
});
