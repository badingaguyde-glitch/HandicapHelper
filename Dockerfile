# ============================================================
# HandicapHelper — React Native Android Build Environment
# ============================================================
# Versions choisies pour la compatibilité maximale avec RN 0.73 :
#   - Ubuntu 22.04 LTS
#   - Node.js 20 LTS
#   - OpenJDK 17 (requis par RN 0.73 + AGP)
#   - Android SDK API 34 / Build Tools 34.0.0
#   - Gradle 8.3 (via gradle-wrapper)
# ============================================================

FROM ubuntu:22.04

# Éviter les prompts interactifs durant l'installation
ENV DEBIAN_FRONTEND=noninteractive

# ── 1. Dépendances système ─────────────────────────────────
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    git \
    unzip \
    zip \
    openjdk-17-jdk \
    android-tools-adb \
    python3 \
    build-essential \
    file \
    && rm -rf /var/lib/apt/lists/*

# ── 2. Node.js 20 LTS via NodeSource ──────────────────────
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

# ── 3. Variables d'environnement Java & Android ───────────
ENV JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
ENV ANDROID_HOME=/opt/android-sdk
ENV ANDROID_SDK_ROOT=/opt/android-sdk
ENV PATH="${JAVA_HOME}/bin:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools:${ANDROID_HOME}/build-tools/34.0.0:${PATH}"

# ── 4. Android SDK Command-line Tools ─────────────────────
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools \
    && wget -q "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip" -O /tmp/cmdline-tools.zip \
    && unzip -q /tmp/cmdline-tools.zip -d /tmp/android-tools \
    && mv /tmp/android-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
    && rm -f /tmp/cmdline-tools.zip \
    && rm -rf /tmp/android-tools

# ── 5. Accepter les licences Android SDK ──────────────────
RUN yes | sdkmanager --licenses > /dev/null 2>&1 || true

# ── 6. Installer les composants Android nécessaires ───────
#   - platform-tools  : adb, fastboot
#   - platforms;android-34 : API 34
#   - build-tools;34.0.0   : aapt, dx, etc.
RUN sdkmanager --install \
    "platform-tools" \
    "platforms;android-34" \
    "build-tools;34.0.0" \
    "cmake;3.22.1"

# ── 7. Dossier de travail ─────────────────────────────────
WORKDIR /app

# ── 8. Copier uniquement les fichiers de dépendances d'abord
#    (pour profiter du cache Docker : si package.json ne change
#     pas, `npm install` ne sera pas relancé)
COPY package.json package-lock.json ./

# ── 9. Installer les dépendances Node.js ──────────────────
RUN npm ci --legacy-peer-deps

# ── 10. Copier le reste du projet ─────────────────────────
COPY . .

# ── 11. Pré-télécharger Gradle pour éviter l'attente au 1er build
RUN cd android && chmod +x gradlew && ./gradlew --version || true

# ── 12. Exposer le port du serveur Metro ──────────────────
EXPOSE 8081

# ── 13. Commande par défaut : démarrer Metro bundler ──────
CMD ["npx", "react-native", "start", "--host", "0.0.0.0"]
