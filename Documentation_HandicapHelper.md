# Documentation Technique Complète : HandicapHelper

## 1. Introduction et Objectif du Projet
**HandicapHelper** est une application mobile d'assistance intelligente destinée aux personnes malvoyantes ou non-voyantes. L'objectif principal de ce projet est de redonner de l'autonomie à ces utilisateurs en leur fournissant une perception augmentée de leur environnement immédiat. L'application agit comme des "yeux numériques", analysant le flux vidéo de la caméra en temps réel pour détecter des obstacles, lire des textes, et décrire des scènes complexes, le tout piloté par des commandes vocales naturelles et restitué via une synthèse vocale (TTS) et des retours haptiques.

---

## 2. Architecture et Conception du Code
L'application est construite sur un modèle architectural modulaire, asynchrone et réactif. Le code est structuré pour séparer strictement l'interface utilisateur (les Composants) de la logique métier et du traitement matériel (les Services).

### 2.1. Principes de conception
- **Modèle Singleton pour les Services** : Tous les services matériels et d'intelligence artificielle (caméra, détection, voix) sont implémentés sous forme de singletons. Cela garantit qu'une seule instance accède aux ressources critiques du téléphone, évitant les conflits matériels et optimisant la mémoire.
- **Approche Réactive** : L'interface utilisateur est construite avec des composants fonctionnels React utilisant des Hooks, réagissant de manière asynchrone aux événements déclenchés par les services (ex: texte détecté, obstacle proche).
- **Isolation de l'Environnement de Test** : Le projet inclut une configuration Jest avancée capable d'isoler les singletons matériels en réinitialisant dynamiquement les modules, garantissant des tests unitaires fiables pour des environnements complexes.

---

## 3. Technologies Utilisées
Le projet s'appuie sur une pile technologique moderne et robuste, centrée sur l'écosystème mobile multiplateforme :
- **Framework Principal** : `React Native (0.73)` — Permet un développement mobile performant avec un accès direct aux modules natifs via le JSI (JavaScript Interface).
- **Langage** : `TypeScript` — Assure la sécurité du typage statique, un élément crucial pour un code robuste lors de l'intégration de multiples services d'IA.
- **Vision par Ordinateur (Caméra)** : `react-native-vision-camera` — Fournit un accès hautement performant au flux caméra.
- **Intelligence Artificielle et Machine Learning** :
  - `react-native-fast-tflite` : Pour l'exécution locale du modèle YOLO-Nano (détection d'obstacles en temps réel) sans nécessiter de connexion internet.
  - `@react-native-ml-kit/text-recognition` : OCR (Reconnaissance Optique de Caractères) propulsé par Google ML Kit pour lire des textes.
- **Accessibilité et Interaction** :
  - `@react-native-voice/voice` : Reconnaissance vocale (Speech-to-Text).
  - `react-native-tts` : Synthèse vocale (Text-to-Speech).
  - `react-native-haptic-feedback` : Retours tactiles vibratoires pour signaler des événements critiques (ex: obstacle imminent).

---

## 4. Détail des Services (Logique Métier)
Les services constituent le cœur du réacteur de l'application. Ils orchestrent les modèles d'IA et le matériel.

### 4.1. `ObstacleDetectionService`
- **Rôle** : Détecte les obstacles physiques sur le chemin de l'utilisateur.
- **Fonctionnement technique** : Charge un modèle TensorFlow Lite (`YOLO-Nano`). Il analyse les "frames" (images) issues de la caméra en temps réel. Si la boîte de délimitation (bounding box) d'un objet occupe une surface critique de l'écran, le service déclenche une alerte (alerte sonore + vibration haptique).
- **Spécificité** : Optimisé pour une exécution locale afin de garantir un temps de latence quasi nul.

### 4.2. `OCRService`
- **Rôle** : Lire le texte présent dans l'environnement (panneaux, documents).
- **Fonctionnement technique** : Prend une capture d'écran via la caméra, la transmet au moteur natif ML Kit de Google, extrait le texte sous forme de chaîne de caractères, le nettoie (suppression des espaces inutiles) et l'envoie au service TTS pour être lu à voix haute.

### 4.3. `SceneDescriptionService`
- **Rôle** : Fournir une analyse contextuelle globale de l'environnement (ex: "Il y a une table avec deux chaises devant vous").
- **Fonctionnement technique** : Interagit avec un modèle d'analyse d'image (MobileNet ou équivalent) pour classifier les objets majeurs d'une scène et génère une phrase descriptive naturelle.

### 4.4. `VoiceService`
- **Rôle** : Écouter et interpréter les requêtes de l'utilisateur.
- **Fonctionnement technique** : Déclenche l'écoute du microphone avec un timeout de sécurité (ex: 5 secondes). Il parse le texte reconnu pour y trouver des mots-clés (ex: "lire", "décrire", "aide") et dispatche des commandes standardisées (ENUMs) vers l'application principale.

### 4.5. `TTSService` (Text-To-Speech)
- **Rôle** : Voix de l'application.
- **Fonctionnement technique** : Gère une file d'attente vocale. Possède une gestion de priorité permettant d'interrompre une longue lecture de texte en cours si une urgence survient (ex: "ATTENTION OBSTACLE").

---

## 5. Détail des Composants (Interface Visuelle)
Bien que l'application soit conçue pour des personnes malvoyantes, l'interface sert de surface de contrôle tactile et de retour pour les aidants ou développeurs.

- **`CameraView.tsx`** : Rend le flux visuel à l'écran. Il intègre un `frameProcessor` (Worklet) qui extrait les images à haute fréquence pour les envoyer aux services d'IA sans bloquer le thread UI (JavaScript).
- **`VoiceCommandButton.tsx`** : Un grand bouton contrasté occupant une large partie de l'écran. Un simple tap lance l'écoute vocale (`VoiceService`).
- **`AudioGuidance.tsx` & `HapticFeedback.tsx`** : Composants "invisibles" ou utilitaires qui encapsulent la logique de déclenchement des retours sensoriels.

---

<br>
<br>

# Guide de Montage, Installation et Déploiement

Ce guide est destiné à toute personne (tierce) souhaitant télécharger le code source dans **Visual Studio Code (VSCode)** et lancer l'application sur un téléphone Android physique.

## Étape 1 : Prérequis Logiciels (À télécharger et installer)
Pour compiler une application React Native pour Android, votre système doit disposer des outils suivants :

1. **Node.js** (Environnement JavaScript)
   - *Lien* : `nodejs.org` (Prenez la version LTS).
2. **JDK 17** (Java Development Kit)
   - L'application exige spécifiquement la version 17 pour compiler Android SDK 34 avec Gradle 8.2+.
   - *Lien* : `adoptium.net` (Temurin 17).
3. **Android Studio** (Outils de compilation Android)
   - *Lien* : `developer.android.com/studio`
   - Lors de l'installation, assurez-vous d'installer : `Android SDK`, `Android SDK Platform`, `Android Virtual Device`.
   - Dans le SDK Manager d'Android Studio, installez **Android 14 (UpsideDownCake - API Level 34)**.
4. **Visual Studio Code (VSCode)**
   - *Lien* : `code.visualstudio.com`

### Configuration des Variables d'Environnement (Windows)
1. Ouvrez le menu Démarrer, cherchez "Variables d'environnement".
2. Ajoutez une variable utilisateur `ANDROID_HOME` pointant vers `C:\Users\VOTRE_NOM\AppData\Local\Android\Sdk`.
3. Ajoutez à la variable système `Path` le chemin suivant : `%ANDROID_HOME%\platform-tools`.
4. Ajoutez une variable système `JAVA_HOME` pointant vers le dossier d'installation du JDK 17 (ex: `C:\Program Files\Eclipse Adoptium\jdk-17...`).

---

## Étape 2 : Préparation du Téléphone Android
Pour que votre code s'exécute sur votre téléphone personnel :
1. Allez dans les **Paramètres** de votre téléphone > **À propos du téléphone**.
2. Tapotez 7 fois consécutives sur **Numéro de build** (ou Version MIUI/Logiciel) jusqu'à ce que le message "Vous êtes maintenant développeur" apparaisse.
3. Retournez dans les Paramètres > **Options pour les développeurs**.
4. Activez **Débogage USB**.
5. Connectez votre téléphone au PC via un câble USB de bonne qualité (gérant le transfert de données).
6. **Important** : Sur le téléphone, acceptez la popup qui demande *"Autoriser le débogage USB depuis cet ordinateur ?"*.

---

## Étape 3 : Commandes VSCode pour télécharger et préparer les modules
1. Ouvrez **VSCode**.
2. Ouvrez le dossier du projet : `Fichier > Ouvrir le dossier...` et sélectionnez `HandicapHelper`.
3. Ouvrez un terminal intégré dans VSCode (`Terminal > Nouveau terminal`).
4. Tapez la commande suivante pour télécharger toutes les dépendances JavaScript :
   ```bash
   npm install
   ```
*(Si vous rencontrez des problèmes de dépendances héritées, utilisez `npm install --legacy-peer-deps`)*.

---

## Étape 4 : Vérification de la connexion et Lancement de l'application
Le lancement nécessite deux terminaux distincts dans VSCode.

### Vérifier la détection du téléphone
Dans un terminal, tapez :
```bash
adb devices
ou
C:\Users\HP-PC\AppData\Local\Android\Sdk\platform-tools\adb.exe devices
```
*Le résultat doit afficher une ligne avec l'ID de votre appareil suivi du mot `device`. Si c'est marqué `unauthorized`, déverrouillez votre téléphone et acceptez la popup.*

### Terminal A : Lancer le Serveur Metro (Bundler)
Ouvrez un premier terminal VSCode et tapez :
```bash
npm start
```
*Laissez ce terminal ouvert. Metro est le serveur qui emballe le code JavaScript et l'envoie au téléphone en temps réel.*

### Terminal B : Compiler et Installer sur le téléphone
Ouvrez un **deuxième terminal** en cliquant sur le bouton "+" dans le panneau des terminaux de VSCode. Tapez la commande suivante :
```bash
npm run android
```
*(Si vous êtes sur Windows PowerShell et que la commande plante, tapez plutôt : `cmd /c "npm run android"`).*

### Que va-t-il se passer ?
1. Gradle (le moteur de build Android) va télécharger les bibliothèques Java natives.
2. Il va compiler les modules complexes comme la caméra et TensorFlow.
3. Il va installer un fichier `.apk` sur votre téléphone.
4. L'application va s'ouvrir automatiquement sur votre téléphone et se connecter au Terminal A (Metro) pour télécharger le code JavaScript.
5. Autorisez les permissions demandées (Caméra, Micro) sur l'écran du téléphone. **L'application est prête !**
