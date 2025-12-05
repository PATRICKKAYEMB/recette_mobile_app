import React from 'react';
import { View, Text } from 'react-native'; // Importation nécessaire pour SimpleLoadingScreen
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';

// --- Importer le hook d'authentification ---
import { useAuth } from '../context/AuthContext'; 

// --- Importer vos écrans et le contenu personnalisé ---
import RecetteCreateScreen from '../features/recettes/screens/RecetteCreateScreen';
import RecetteListScreen from '../features/recettes/screens/RecetteListScreen';
import DepenseCreateScreen from '../features/depenses/screens/DepenseCreateScreen';
import DepensesListScreen from '../features/depenses/screens/DepenseListScreen';
import LoginScreen from '../features/auth/screens/LoginScreen';
// ÉCRANS D'ANALYSE
import TotalGeneralScreen from '../features/recettes/screens/TotalGeneralScreen';
import TotalServiceScreen from '../features/recettes/screens/TotalServiceScreen';

import CustomDrawer from './CustomDrawer';


const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

// --- 0. Écran de chargement (Affiché lors de la vérification initiale de la session) ---
function SimpleLoadingScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 18, color: '#333' }}>Chargement de la session...</Text>
    </View>
  );
}


// --- 1. Stack Navigator pour l'Authentification (Non-authentifié) ---
function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name='Login' component={LoginScreen} />
            {/* Si vous avez d'autres écrans d'authentification, ajoutez-les ici */}
        </Stack.Navigator>
    );
}

// --- 2. Stack Navigator pour les Recettes (Authentifié) ---
function RecettesStack() {
  return (
    <Stack.Navigator 
        // L'écran de connexion a été retiré, nous commençons directement sur la liste
        initialRouteName="RecettesList" 
        screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="RecettesList" component={RecetteListScreen} />
      <Stack.Screen name="RecetteCreate" component={RecetteCreateScreen} />
    </Stack.Navigator>
  );
}

// --- 3. Stack Navigator pour les Dépenses (Authentifié) ---
function DepensesStack() {
  return (
    <Stack.Navigator 
        initialRouteName="DepensesList" 
        screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="DepensesList" component={DepensesListScreen} />
      <Stack.Screen name="DepenseCreate" component={DepenseCreateScreen} />
    </Stack.Navigator>
  );
}


// --- 4. Drawer Navigator Principal (Authentifié) ---
function MainDrawer() {
    return (
        <Drawer.Navigator 
            initialRouteName="RecettesNav"
            screenOptions={{
                headerShown: false, 
                drawerActiveTintColor: '#2e78b7',
                drawerLabelStyle: { fontSize: 16 },
                safeAreaInsets: {bottom: 0 }    
            }}
            drawerContent={(props) => <CustomDrawer {...props} />} 
        >
            
            {/* ÉCRANS D'ANALYSE : Masqués du Drawer par défaut car gérés dans CustomDrawer */}
            <Drawer.Screen 
                name="TotalGeneral" 
                component={TotalGeneralScreen} 
                options={{ 
                    drawerLabel: 'Total Général (Cache)', 
                    drawerItemStyle: { height: 0, overflow: 'hidden' } // MASQUE L'ÉLÉMENT
                }} 
            />
            <Drawer.Screen 
                name="TotalService" 
                component={TotalServiceScreen} 
                options={{ 
                    drawerLabel: 'Total Service (Cache)', 
                    drawerItemStyle: { height: 0, overflow: 'hidden' } // MASQUE L'ÉLÉMENT
                }} 
            />

            {/* PILES PRINCIPALES */}
            <Drawer.Screen 
                name="RecettesNav" 
                component={RecettesStack} 
                options={{ 
                    drawerLabel: 'Recettes Nav (Cache)',
                    drawerItemStyle: { height: 0, overflow: 'hidden' } // MASQUE L'ÉLÉMENT
                }}
            />
            <Drawer.Screen 
                name="DepensesNav" 
                component={DepensesStack} 
                options={{ 
                    drawerLabel: 'Dépenses Nav (Cache)',
                    drawerItemStyle: { height: 0, overflow: 'hidden' } // MASQUE L'ÉLÉMENT
                }}
            />
        
        </Drawer.Navigator>
    );
}


// --- 5. App Navigator Principal (Contrôleur d'authentification) ---
export default function AppNavigator() {
    // Récupère l'état d'authentification et de chargement
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        // Affiche un écran de chargement pendant la vérification initiale de la session Supabase
        return <SimpleLoadingScreen />; 
    }

    return (
        <NavigationContainer>
            {/* Rendu conditionnel : si authentifié, affiche le tiroir principal, sinon affiche l'écran de connexion */}
            {isAuthenticated ? <MainDrawer /> : <AuthStack />}
        </NavigationContainer>
    );
}