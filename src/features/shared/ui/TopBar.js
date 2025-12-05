import React from 'react';
import { View, Text, StyleSheet, Platform, StatusBar, TouchableOpacity, SafeAreaView ,} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const TopBar = ({ title = 'Mon Application' }) => {
  const navigation = useNavigation();

  const handleMenuPress = () => {
    if (navigation && navigation.openDrawer) {
      navigation.openDrawer();
    } else {
      console.warn("Navigation ou openDrawer n'est pas disponible.");
    }
  };

  // La hauteur de la barre d'état est gérée par la SafeAreaView et le padding.
  
  return (
    // 🚨 Utilisation de SafeAreaView pour gérer l'encoche
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.bar}>
        
        {/* Bouton pour ouvrir le Sidebar/Drawer */}
        <TouchableOpacity onPress={handleMenuPress} style={styles.iconContainer}>
          <Icon name="menu-outline" size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>{title}</Text>

        {/* Bouton de Notification/Action */}
        <TouchableOpacity style={styles.iconContainer}> 
           <Icon name="notifications-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default TopBar;

const styles = StyleSheet.create({
    // 🚨 SafeAreaView prend la couleur de la barre pour remplir toute la zone supérieure
    safeArea: {
        backgroundColor: '#2e78b7',
        // Sur Android, on ajoute une marge pour la barre d'état si elle n'est pas gérée par SafeAreaView
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, 
    },
    bar: {
        width: '100%',
        height: 55, // 🚨 Hauteur Fixe de la barre de navigation elle-même
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        flexDirection: 'row',
        // 🚨 RETRAIT du backgroundColor ici, car il est déjà défini dans safeArea et inutile
    },
    title: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1, // Assure que le titre prend le maximum d'espace
        textAlign: 'center',
    },
    iconContainer: {
        width: 35, // Assure que les icônes (menu et notif) ont la même largeur
        alignItems: 'center',
    }
});