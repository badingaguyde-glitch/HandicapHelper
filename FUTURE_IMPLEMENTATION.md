# Guide d'Implémentation : Passage de la Simulation à la Détection Réelle

Ce document sert de feuille de route pour remplacer la simulation actuelle par une détection physique réelle d'obstacles et une description de scène en extérieur à l'aide de modèles d'intelligence artificielle.

---

## 1. Acquisition et intégration des modèles TFLite

Pour que l'application détecte de vrais objets, vous devez intégrer des fichiers de modèles TensorFlow Lite (`.tflite`) légers et optimisés pour le mobile.

### A. Modèle de détection d'obstacles (YOLO)
1. **Téléchargement/Génération :** Téléchargez ou exportez un modèle **YOLOv8-Nano** ou **YOLOv5-Nano** quantisé (INT8 ou FP16) entraîné sur le dataset COCO (80 classes courantes incluant piétons, voitures, poteaux, bus, sacs, etc.).
2. **Emplacement :** Placez le fichier sous `assets/models/yolo_nano.tflite`.
3. **Activation dans le code :** Dans [ObstacleDetectionService.ts](file:///c:/Users/HP-PC/OneDrive/Bureau/HandicapHelper/app/src/services/ObstacleDetectionService.ts), décommentez la ligne de chargement :
   ```typescript
   source = require('../../../assets/models/yolo_nano.tflite');
   ```

### B. Modèle de description de scène (Classification ou Captioning)
1. **Téléchargement :** Obtenez un modèle de classification d'image comme **MobileNetV3 SSD** ou un modèle de génération de légendes (image captioning) léger au format `.tflite`.
2. **Emplacement :** Placez le fichier sous `assets/models/detection.tflite`.
3. **Activation dans le code :** Dans [SceneDescriptionService.ts](file:///c:/Users/HP-PC/OneDrive/Bureau/HandicapHelper/app/src/services/SceneDescriptionService.ts), décommentez la ligne de chargement :
   ```typescript
   source = require('../../../assets/models/detection.tflite');
   ```

---

## 2. Activation du Frame Processor de la Caméra

Les modèles d'IA ont besoin d'analyser le flux vidéo en temps réel. Pour cela, vous devez réactiver le processeur de frames dans l'application.

Dans [CameraView.tsx](file:///c:/Users/HP-PC/OneDrive/Bureau/HandicapHelper/app/src/components/CameraView.tsx) :

1. Réimportez `useFrameProcessor` de la bibliothèque `react-native-vision-camera`.
2. Décommentez la structure du `frameProcessor` :
   ```typescript
   const frameProcessor = useFrameProcessor((frame) => {
     'worklet'
     if (mode === 'obstacle' && ObstacleDetectionService.isActive()) {
       // 1. Extraire les pixels de la frame et les redimensionner (ex: 300x300 RGB)
       // const frameData = extractFrameData(frame);
       
       // 2. Envoyer les données vers le thread JS pour l'inférence
       // runOnJS(ObstacleDetectionService.processFrame)(frameData, frame.width, frame.height);
     }
   }, [mode]);
   ```
3. Associez-le au composant `<Camera>` :
   ```tsx
   <Camera
     ref={ref}
     style={StyleSheet.absoluteFill}
     device={device}
     isActive={isActive}
     frameProcessor={frameProcessor}
     frameProcessorFps={5} // Traiter 5 frames par seconde pour économiser la batterie
     photo={true}
   />
   ```

---

## 3. Conversion des Frames en Tenseurs (JSI / C++)

Le flux caméra fournit des frames brutes (généralement au format YUV ou RGB brut selon la plateforme). Les modèles TFLite exigent un tenseur normalisé (généralement un `Float32Array`).
Pour effectuer cette conversion de manière extrêmement rapide (sans bloquer le thread principal) :

* **Option Recommandée :** Utilisez ou écrivez un plugin natif pour `react-native-vision-camera` (par exemple un plugin JSI en C++) qui redimensionne l'image aux dimensions attendues par le modèle (ex: $320 \times 320$ pixels) et convertit les valeurs des canaux de couleurs $0-255$ en valeurs normalisées entre $0.0$ et $1.0$.
* Les données converties sous forme de `Float32Array` sont ensuite passées à la fonction `processFrame` du service de détection.

---

## 4. Extraction et Parsage des Sorties (Post-processing)

Une fois que le modèle s'est exécuté (`model.run`), il renvoie des tableaux de nombres contenant les résultats de l'inférence. Vous devez adapter le code pour décoder ces valeurs :

Dans la méthode `extractDetections` de [ObstacleDetectionService.ts](file:///c:/Users/HP-PC/OneDrive/Bureau/HandicapHelper/app/src/services/ObstacleDetectionService.ts) :
1. **Identifier les Sorties :** Les modèles YOLO sortent généralement un tenseur contenant les coordonnées des boîtes englobantes, la confiance, et la probabilité de chaque classe d'objet.
2. **Filtrage par Seuil (Thresholding) :** Ignorez toutes les détections ayant un score de confiance inférieur à 50% (`score < 0.5`).
3. **Suppression Non Maximale (NMS) :** Si plusieurs boîtes se chevauchent pour le même objet, appliquez un algorithme NMS pour ne garder que la meilleure boîte.
4. **Calcul de la Distance :** Utilisez la hauteur ou la largeur de la boîte englobante pour estimer la distance de l'obstacle par rapport à l'utilisateur (comme esquissé dans le code avec la focale virtuelle).
