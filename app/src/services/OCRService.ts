import TextRecognition from '@react-native-ml-kit/text-recognition';
import TTSService from './TTSService';

class OCRService {
  /**
   * Reconnaît le texte à partir de l'URI d'une image locale
   * @param imageUri URI de l'image (file://...)
   */
  public async recognizeText(imageUri: string): Promise<string> {
    try {
      const result = await TextRecognition.recognize(imageUri);
      
      if (!result || !result.text || result.text.trim().length === 0) {
        const msg = "Aucun texte détecté.";
        TTSService.speak(msg);
        return msg;
      }
      
      const fullText = result.text.trim();
      
      TTSService.speak("Texte détecté : " + fullText);
      return fullText.trim();
    } catch (error) {
      console.error("Erreur OCR:", error);
      const msg = "Erreur de lecture du texte.";
      TTSService.speak(msg);
      return msg;
    }
  }
}

export default new OCRService();
