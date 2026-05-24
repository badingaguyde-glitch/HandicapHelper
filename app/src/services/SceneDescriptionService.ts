import { loadTensorflowModel } from 'react-native-fast-tflite';
import TTSService from './TTSService';

// Labels standards de COCO pour MobileNet SSD (extrait simplifié)
const COCO_LABELS = [
  'personne', 'vélo', 'voiture', 'moto', 'avion', 'bus', 'train', 'camion', 'bateau', 'feu de signalisation',
  'bouche d\'incendie', 'panneau stop', 'parcmètre', 'banc', 'oiseau', 'chat', 'chien', 'cheval', 'mouton', 'vache',
  'éléphant', 'ours', 'zèbre', 'girafe', 'sac à dos', 'parapluie', 'sac à main', 'cravate', 'valise', 'frisbee',
  'skis', 'snowboard', 'ballon de sport', 'cerf-volant', 'batte de baseball', 'gant de baseball', 'planche à roulettes', 'planche de surf', 'raquette de tennis', 'bouteille',
  'verre à vin', 'tasse', 'fourchette', 'couteau', 'cuillère', 'bol', 'banane', 'pomme', 'sandwich', 'orange',
  'brocoli', 'carotte', 'hot dog', 'pizza', 'donut', 'gâteau', 'chaise', 'canapé', 'plante en pot', 'lit',
  'table à manger', 'toilettes', 'télévision', 'ordinateur portable', 'souris', 'télécommande', 'clavier', 'téléphone portable', 'micro-ondes', 'four',
  'grille-pain', 'évier', 'réfrigérateur', 'livre', 'horloge', 'vase', 'ciseaux', 'ours en peluche', 'sèche-cheveux', 'brosse à dents'
];

class SceneDescriptionService {
  private model: any = null;
  private isModelLoaded = false;

  public async loadModel() {
    try {
      let source: any = null;
      // Pour utiliser un modèle local réel, ajoutez le fichier tflite et décommentez la ligne suivante :
      // source = require('../../../assets/models/detection.tflite');

      if (source) {
        this.model = await loadTensorflowModel(source);
        this.isModelLoaded = true;
        console.log('Modèle Scene Description chargé physiquement');
      } else {
        throw new Error('Modèle absent, utilisation de la simulation.');
      }
    } catch (e) {
      console.log('Modèle Scene Description physique absent. Utilisation du mode simulation.');
      this.model = {
        delegate: 'default',
        run: async (input: any) => {
          return [];
        },
        runSync: (input: any) => {
          return [];
        },
        inputs: [],
        outputs: []
      };
      this.isModelLoaded = true;
    }
  }

  /**
   * Analyse une frame et génère une description en langage naturel
   * @param frameData Données de la frame redimensionnées pour le modèle (ex: 300x300 RGB)
   */
  public async describeScene(frameData: Float32Array): Promise<string> {
    if (!this.isModelLoaded || !this.model) {
      return "Modèle non chargé.";
    }

    try {
      const output = await this.model.run([frameData]);
      
      // Post-processing fictif pour MobileNet SSD
      // output contient typiquement: boxes, classes, scores, num_detections
      // Ici nous mockons la logique d'extraction car elle dépend du format exact du TFLite
      const detections = this.processOutput(output);
      
      if (detections.length === 0) {
        const msg = "Aucun objet clairement identifiable.";
        TTSService.speak(msg);
        return msg;
      }

      // Construire une phrase naturelle
      const counts: Record<string, number> = {};
      detections.forEach(d => {
        counts[d.label] = (counts[d.label] || 0) + 1;
      });

      const parts = Object.keys(counts).map(label => {
        const count = counts[label];
        return `${count} ${label}${count > 1 ? 's' : ''}`;
      });

      const description = `Je vois : ${parts.join(', ')} devant vous.`;
      TTSService.speak(description);
      return description;

    } catch (error) {
      console.error('Erreur inférence Scene Description', error);
      return "Erreur d'analyse de la scène.";
    }
  }

  private processOutput(output: any): Array<{label: string, score: number}> {
    // Logique simplifiée pour l'exemple.
    // Dans la réalité, on itère sur les scores > seuil (ex: 0.6)
    // et on récupère la classe correspondante dans COCO_LABELS
    // Ceci est un mock pour la démonstration de l'architecture
    return [
      { label: 'personne', score: 0.85 },
      { label: 'chaise', score: 0.75 }
    ];
  }
}

export default new SceneDescriptionService();
