import Tts from 'react-native-tts';

class TTSService {
  private isReady = false;
  private queue: string[] = [];
  private speaking = false;
  private onSpeechFinishCallbacks: Set<() => void> = new Set();

  constructor() {
    this.init();
  }

  private async init() {
    try {
      Tts.setDefaultLanguage('fr-FR');
      Tts.setDefaultRate(0.5); // Vitesse par défaut
      Tts.setDefaultPitch(1.0); // Hauteur par défaut

      Tts.addEventListener('tts-start', () => {
        this.speaking = true;
      });

      Tts.addEventListener('tts-finish', () => {
        this.speaking = false;
        this.notifySpeechFinish();
        this.processQueue();
      });

      Tts.addEventListener('tts-cancel', () => {
        this.speaking = false;
        this.notifySpeechFinish();
        this.processQueue();
      });

      this.isReady = true;
    } catch (error) {
      console.error('Erreur initialisation TTS', error);
    }
  }

  private notifySpeechFinish() {
    this.onSpeechFinishCallbacks.forEach(callback => {
      try {
        callback();
      } catch (e) {
        console.error(e);
      }
    });
  }

  public registerSpeechFinishListener(callback: () => void) {
    this.onSpeechFinishCallbacks.add(callback);
    return () => {
      this.onSpeechFinishCallbacks.delete(callback);
    };
  }

  public async speak(text: string, priority: 'high' | 'normal' = 'normal') {
    if (!this.isReady) return;

    if (priority === 'high') {
      // Pour les alertes urgentes (ex: obstacles), on coupe ce qui est en cours et on vide la file
      this.stop();
      this.queue = [];
      Tts.speak(text);
    } else {
      if (this.speaking) {
        this.queue.push(text);
      } else {
        Tts.speak(text);
      }
    }
  }

  private processQueue() {
    if (this.queue.length > 0 && !this.speaking) {
      const nextText = this.queue.shift();
      if (nextText) {
        Tts.speak(nextText);
      }
    }
  }

  public stop() {
    Tts.stop();
  }

  public setRate(rate: number) {
    Tts.setDefaultRate(rate);
  }

  public setLanguage(lang: string) {
    Tts.setDefaultLanguage(lang);
  }
}

export default new TTSService();
