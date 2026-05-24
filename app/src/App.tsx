import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, SafeAreaView } from 'react-native';

// Screens
import { HomeScreen } from './screens/HomeScreen';
import { OCRScreen } from './screens/OCRScreen';
import { SceneDescriptionScreen } from './screens/SceneDescriptionScreen';
import { ObstacleDetectionScreen } from './screens/ObstacleDetectionScreen';
import { CommunicationScreen } from './screens/CommunicationScreen';
import { SettingsScreen } from './screens/SettingsScreen';

import TTSService from './services/TTSService';
import { CONSTANTS } from './utils/constants';

const Tab = createBottomTabNavigator();

const App = () => {
  useEffect(() => {
    // Tutoriel vocal au premier lancement (simplifié pour la démo)
    setTimeout(() => {
      TTSService.speak(CONSTANTS.MESSAGES.WELCOME);
    }, 1000);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#121212',
            },
            headerTintColor: '#fff',
            tabBarStyle: {
              backgroundColor: '#121212',
              borderTopColor: '#333',
            },
            tabBarActiveTintColor: '#007AFF',
            tabBarInactiveTintColor: '#888',
            // Lecture vocale du nom de l'onglet gérée par l'accessibilité native de React Navigation
          }}
        >
          <Tab.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'Accueil', tabBarAccessibilityLabel: 'Onglet Accueil' }} 
          />
          <Tab.Screen 
            name="OCR" 
            component={OCRScreen} 
            options={{ title: 'Lecture', tabBarAccessibilityLabel: 'Onglet Lecture de texte' }} 
          />
          <Tab.Screen 
            name="Scene" 
            component={SceneDescriptionScreen} 
            options={{ title: 'Scène', tabBarAccessibilityLabel: 'Onglet Description de scène' }} 
          />
          <Tab.Screen 
            name="Obstacle" 
            component={ObstacleDetectionScreen} 
            options={{ title: 'Obstacles', tabBarAccessibilityLabel: 'Onglet Obstacles' }} 
          />
          <Tab.Screen 
            name="Communication" 
            component={CommunicationScreen} 
            options={{ title: 'Parler', tabBarAccessibilityLabel: 'Onglet Communication vocale' }} 
          />
          <Tab.Screen 
            name="Settings" 
            component={SettingsScreen} 
            options={{ title: 'Paramètres', tabBarAccessibilityLabel: 'Onglet Paramètres' }} 
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
};

export default App;
