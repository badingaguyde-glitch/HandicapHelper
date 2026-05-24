# HandicapHelper — Guide de développement Docker

> Application React Native d'aide à l'accessibilité pour personnes handicapées.
> L'environnement de développement est entièrement conteneurisé avec Docker pour garantir le même fonctionnement sur **tous les postes** (Windows, Mac, Linux), sans conflits de versions JDK, Node.js ou Android SDK.

---

## ✅ Pré-requis

Avant de commencer, chaque développeur doit avoir installé sur sa machine :

| Outil | Version minimale | Lien de téléchargement |
|---|---|---|
| **Docker Desktop** | 4.x ou plus | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) |
| **Android Studio** (pour ADB) | Hedgehog ou plus | [developer.android.com/studio](https://developer.android.com/studio) |
| **Git** | Toute version récente | Inclus dans Git for Windows |

> **Note :** Vous n'avez **PAS** besoin d'installer Java, Node.js, ni le SDK Android manuellement. Docker gère tout cela automatiquement.

---

## 🚀 Démarrage rapide

### Étape 1 — Cloner le projet

```bash
git clone <url-du-repo>
cd HandicapHelper
```

### Étape 2 — Construire l'image Docker (une seule fois)

Cette commande télécharge Ubuntu, Java 17, Node.js 20, et le SDK Android. Elle prend **5 à 15 minutes** la première fois, puis est mise en cache.

```bash
docker-compose build
```

### Étape 3 — Préparer votre téléphone Android

1. Activez le **Mode développeur** sur votre téléphone (Paramètres → À propos → Tapez 7 fois sur "Numéro de build").
2. Activez le **Débogage USB** (Paramètres → Options du développeur → Débogage USB).
3. Branchez votre téléphone en USB à votre PC.
4. Acceptez le popup "Autoriser le débogage USB" sur votre téléphone.

### Étape 4 — Exposer ADB depuis votre PC vers Docker

Docker ne peut pas accéder directement au port USB. Il faut donc que le serveur ADB de votre PC soit accessible via le réseau :

**Sur Windows (PowerShell, en tant qu'Administrateur) :**
```powershell
# Tuer tout serveur ADB existant et en démarrer un nouveau
# qui écoute sur toutes les interfaces réseau (pas seulement localhost)
adb kill-server
adb -a nodaemon server start
```

> ⚠️ **Laissez cette fenêtre PowerShell ouverte** pendant tout votre développement.

### Étape 5 — Lancer l'environnement de développement

**Terminal 1 — Démarrer le serveur Metro (JavaScript) :**
```bash
docker-compose up metro
```

**Terminal 2 — Compiler et installer l'APK sur votre téléphone :**
```bash
docker-compose run --rm build
```

L'application se lancera automatiquement sur votre téléphone. Le rechargement à chaud (Fast Refresh) fonctionnera dès que vous modifierez un fichier `.ts` ou `.tsx`.

---

## 📦 Génération de l'APK de release (Déploiement)

Pour générer un APK prêt pour le Play Store :

```bash
docker-compose run --rm release
```

L'APK final sera disponible dans :
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## 🔧 Commandes utiles

| Commande | Description |
|---|---|
| `docker-compose build` | Reconstruire l'image (après modification du Dockerfile) |
| `docker-compose up metro` | Démarrer le serveur Metro |
| `docker-compose run --rm build` | Compiler et installer l'APK debug |
| `docker-compose run --rm release` | Générer l'APK de release |
| `docker-compose down` | Arrêter tous les services |
| `docker-compose down -v` | Arrêter et supprimer les volumes (reset complet) |

---

## 🐛 Résolution de problèmes courants

**`adb: error: cannot connect to daemon`**
→ Relancez la commande `adb -a nodaemon server start` dans PowerShell en tant qu'Administrateur et laissez la fenêtre ouverte.

**`INSTALL_FAILED_UPDATE_INCOMPATIBLE`**
→ Désinstallez l'ancienne version de l'app sur votre téléphone et relancez `docker-compose run --rm build`.

**`No connected devices`**
→ Vérifiez que le Débogage USB est bien activé et que vous avez accepté le popup sur votre téléphone. Essayez un autre câble USB.

**L'image Docker prend trop de temps à builder**
→ C'est normal la première fois (téléchargement du SDK Android ~1 Go). Les builds suivants utilisent le cache et sont beaucoup plus rapides.

---

## 📐 Architecture de l'environnement

```
Votre PC Windows
│
├── Docker Desktop (WSL2)
│   ├── Container: handicaphelper_metro
│   │   └── Metro Bundler (port 8081)
│   │       └── Node.js 20, JDK 17, Android SDK 34
│   │
│   └── Container: handicaphelper_build
│       └── Gradle + ADB → Connecté à votre téléphone via ADB Host
│
├── ADB Server (Windows, port 5037)
│   └── Pont USB → Téléphone Android physique
│
└── Téléphone Android
    └── Application HandicapHelper (Fast Refresh actif)
```

---

## 🔒 Versions utilisées (épinglées)

| Composant | Version | Raison |
|---|---|---|
| **Ubuntu** | 22.04 LTS | Base stable et supportée jusqu'en 2027 |
| **Node.js** | 20 LTS | Compatible React Native 0.73 |
| **OpenJDK** | 17 | Requis par React Native 0.73 + Android Gradle Plugin |
| **Android SDK** | API 34 | `targetSdkVersion` du projet |
| **Build Tools** | 34.0.0 | Correspond à `buildToolsVersion` dans `build.gradle` |
| **Gradle** | 8.3 | Défini dans `gradle-wrapper.properties` |
