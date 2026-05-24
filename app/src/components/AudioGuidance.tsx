import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
// Ce composant pourrait utiliser react-native-sound pour des bips directionnels
// Dans cette démo, il représente visuellement une grille et pourrait jouer des sons

interface Props {
  active: boolean;
}

export const AudioGuidance: React.FC<Props> = ({ active }) => {
  useEffect(() => {
    if (active) {
      // Démarrer la boucle de sons de guidage
    } else {
      // Arrêter la boucle
    }
  }, [active]);

  if (!active) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.grid}>
        <View style={styles.cell} />
        <View style={styles.cell} />
        <View style={styles.cell} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 0, 0.3)',
  }
});
