import React, { forwardRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import { useCamera } from '../hooks/useCamera';

interface Props {
  onFrame?: (frameData: any) => void;
  mode: 'ocr' | 'scene' | 'obstacle' | 'none';
}

export const CameraView = forwardRef<Camera, Props>(({ mode }, ref) => {
  const { device, hasPermission, isActive } = useCamera();

  if (!hasPermission) return <View style={styles.container}><Text>Pas de permission caméra</Text></View>;
  if (device == null) return <View style={styles.container}><Text>Caméra non disponible</Text></View>;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera
        ref={ref}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        photo={true}
      />
    </View>
  );
});


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  }
});
