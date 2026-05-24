import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import TTSService from './TTSService';
import BackgroundTimer from 'react-native-background-timer';

export type VoiceCommand = 
  | 'LIRE_TEXTE'
  | 'DECRIRE_SCENE'
  | 'TOGGLE_OBSTACLES'
  | 'POSITION'
  | 'AIDE'
  | 'AUGMENTER_VOLUME'
  | 'DIMINUER_VOLUME'
  | 'INCONNU';

type CommandCallback = (command: VoiceCommand) => void;

class VoiceService {
  private isListening = false;
  private callback: CommandCallback | null = null;
  private timeoutId: number | null = null;

  constructor() {
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
    Voice.onSpeechEnd = this.onSpeechEnd.bind(this);
  }

  public setCallback(cb: CommandCallback) {
    this.callback = cb;
  }

  public async startListening() {
    if (this.isListening) return;
    try {
      await Voice.start('fr-FR');
      this.isListening = true;
      TTSService.speak("J'écoute.");
      
      // Timeout de 5 secondes d'inactivité
      this.timeoutId = BackgroundTimer.setTimeout(() => {
        this.stopListening();
        TTSService.speak("Fin de l'écoute.");
      }, 5000);
      
    } catch (e) {
      console.error(e);
      TTSService.speak("Erreur du micro.");
    }
  }

  public async stopListening() {
    if (!this.isListening) return;
    try {
      if (this.timeoutId) {
        BackgroundTimer.clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }
      await Voice.stop();
      this.isListening = false;
    } catch (e) {
      console.error(e);
    }
  }

  private onSpeechResults(e: SpeechResultsEvent) {
    if (e.value && e.value.length > 0) {
      const text = e.value[0].toLowerCase();
      const command = this.parseCommand(text);
      
      if (this.callback) {
        this.callback(command);
      }
      
      this.stopListening();
    }
  }

  private onSpeechError(e: SpeechErrorEvent) {
    console.error('Erreur reconnaissance vocale', e.error);
    this.stopListening();
  }

  private onSpeechEnd() {
    this.isListening = false;
  }

  private parseCommand(text: string): VoiceCommand {
    if (text.includes('lire') || text.includes('texte')) return 'LIRE_TEXTE';
    if (text.includes('décrire') || text.includes('scène')) return 'DECRIRE_SCENE';
    if (text.includes('obstacle')) return 'TOGGLE_OBSTACLES';
    if (text.includes('où suis-je') || text.includes('position')) return 'POSITION';
    if (text.includes('aide')) return 'AIDE';
    if (text.includes('augmenter') && text.includes('volume')) return 'AUGMENTER_VOLUME';
    if (text.includes('diminuer') && text.includes('volume')) return 'DIMINUER_VOLUME';
    return 'INCONNU';
  }
}

export default new VoiceService();
