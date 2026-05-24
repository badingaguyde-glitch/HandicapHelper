const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Ajout de l'extension tflite pour TensorFlow Lite
    assetExts: [...getDefaultConfig(__dirname).resolver.assetExts, 'tflite'],

    // Exclure fsevents (paquet macOS uniquement) pour éviter les erreurs ENOENT sur Windows
    blockList: [
      /node_modules[/\\]fsevents[/\\].*/,
      // Exclure le dossier TempApp (scaffold temporaire) du watcher Metro
      /TempApp[/\\].*/,
    ],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
