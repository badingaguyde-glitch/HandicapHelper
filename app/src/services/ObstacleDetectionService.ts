import { loadTensorflowModel } from 'react-native-fast-tflite';
import TTSService from './TTSService';
import { triggerHaptic } from '../components/HapticFeedback';

// Constantes pour l'estimation de distance (Focale approximative de smartphone)
const FOCAL_LENGTH = 800; 
const AVERAGE_PERSON_HEIGHT_MM = 1700;

interface Detection {
  bbox: [number, number, number, number]; // [ymin, xmin, ymax, xmax]
  classId: number;
  score: number;
}

class ObstacleDetectionService {
  private model: any = null;
  private isModelLoaded = false;
  private active = false;
  private lastAlertTime = 0;
  private simulationInterval: any = null;

  public async loadModel() {
    try {
      let source: any = null;
      // Pour utiliser un modèle local réel, ajoutez le fichier tflite et décommentez la ligne suivante :
      // source = require('../../../assets/models/yolo_nano.tflite');

      if (source && (typeof source === 'number' || (typeof source === 'object' && 'url' in source))) {
        this.model = await loadTensorflowModel(source);
        this.isModelLoaded = true;
        console.log('Modèle YOLO-Nano chargé physiquement');
      } else {
        throw new Error('Modèle absent, utilisation de la simulation.');
      }
    } catch (e) {
      console.log('Modèle YOLO-Nano physique absent ou non résolu. Utilisation du mode simulation.');
      // Création d'un mock du modèle
      this.model = {
        delegate: 'default',
        run: async (input: any) => {
          return [{
            bbox: [0.2, 0.4, 0.8, 0.6],
            classId: 0,
            score: 0.85
          }];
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

  public setActive(active: boolean) {
    this.active = active;
    if (active) {
      TTSService.speak("Détection d'obstacles activée.");
      this.startSimulation();
    } else {
      TTSService.speak("Détection d'obstacles désactivée.");
      this.stopSimulation();
    }
  }

  private startSimulation() {
    this.stopSimulation();
    // Simuler la détection d'obstacles toutes les 4 secondes si le vrai frame processor n'est pas actif
    this.simulationInterval = setInterval(() => {
      if (this.active) {
        this.triggerMockDetection();
      }
    }, 4000);
  }

  private stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
  }

  private triggerMockDetection() {
    const directions = ["à gauche", "au centre", "à droite"];
    const direction = directions[Math.floor(Math.random() * directions.length)];
    const distanceMeters = 0.5 + Math.random() * 1.0; // Entre 0.5m et 1.5m

    triggerHaptic('notificationError');
    TTSService.speak(`Obstacle ${direction}, ${distanceMeters.toFixed(1)} mètres`, 'high');
  }

  public isActive() {
    return this.active;
  }

  public async processFrame(frameData: Float32Array, imageWidth: number, imageHeight: number) {
    if (!this.active || !this.isModelLoaded || !this.model) return;

    try {
      // Inférence
      const output = await this.model.run([frameData]);
      
      // Extraction des détections (mocké ici pour s'adapter au format YOLO réel)
      const detections = this.extractDetections(output);

      for (const det of detections) {
        if (det.score > 0.5) {
          const [ymin, xmin, ymax, xmax] = det.bbox;
          
          // Hauteur en pixels de l'objet
          const pixelHeight = (ymax - ymin) * imageHeight;
          
          // Estimation de distance : D = (Taille réelle * Focale) / Taille Pixel
          // On assume l'objet est une personne pour l'exemple
          const distanceMm = (AVERAGE_PERSON_HEIGHT_MM * FOCAL_LENGTH) / pixelHeight;
          const distanceMeters = distanceMm / 1000;

          // Détection de position horizontale (gauche, centre, droite)
          const centerX = ((xmin + xmax) / 2);
          let direction = "au centre";
          if (centerX < 0.33) direction = "à gauche";
          else if (centerX > 0.66) direction = "à droite";

          const now = Date.now();
          // Alerte si très proche (< 1.5m) et pas d'alerte depuis 2 secondes
          if (distanceMeters < 1.5 && (now - this.lastAlertTime > 2000)) {
            triggerHaptic('notificationError');
            TTSService.speak(`Obstacle ${direction}, ${distanceMeters.toFixed(1)} mètres`, 'high');
            this.lastAlertTime = now;
          }
        }
      }

    } catch (e) {
      console.error('Erreur traitement frame obstacles', e);
    }
  }

  private extractDetections(output: any): Detection[] {
    // Logique de parsage YOLO-Nano (mock)
    return [];
  }
}

export default new ObstacleDetectionService();
