import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

const BottomBar = () => {
    const navigation = useNavigation();
    const route = useRoute(); 

    const navItems = [
        { name: 'Dashboard', label: 'Accueil', icon: 'home-outline', activeIcon: 'home' },
        { name: 'RecettesNav', label: 'Recettes', icon: 'arrow-up-circle-outline', activeIcon: 'arrow-up-circle' },
        { name: 'DepensesNav', label: 'Dépenses', icon: 'arrow-down-circle-outline', activeIcon: 'arrow-down-circle' },
        { name: 'TotalGeneral', label: 'Analyse', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
    ];
    
    const isRouteActive = (routeName) => {
        // La méthode la plus robuste pour vérifier la route active dans un Drawer/Stack
        const currentRouteName = navigation.getState().routes[navigation.getState().index].name;
        return currentRouteName.includes(routeName) || currentRouteName === routeName;
    };

    return (
        // 🚨 SafeAreaView pour éviter la barre de navigation du système
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {navItems.map((item) => {
                    const isActive = isRouteActive(item.name);
                    const iconName = isActive ? item.activeIcon : item.icon;
                    // Utiliser la couleur principale si actif, sinon gris
                    const iconColor = isActive ? styles.activeText.color : styles.navText.color; 

                    return (
                        <TouchableOpacity 
                            key={item.name} 
                            style={styles.navButton}
                            onPress={() => navigation.navigate(item.name)}
                        >
                            <Icon 
                                name={iconName} 
                                size={24} 
                                color={iconColor} 
                            />
                            <Text style={[styles.navText, isActive && styles.activeText]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </SafeAreaView>
    );
};

export default BottomBar;

const styles = StyleSheet.create({
    // 🚨 Le fond de la SafeAreaView doit être de la couleur de la barre pour remplir la zone de l'encoche/barre système
    safeArea: {
        backgroundColor: '#fff', // Généralement blanc ou la couleur du conteneur
    },
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 60, // 🚨 Hauteur Fixe (au lieu de 10%)
        backgroundColor: '#fff', // Rendre la barre blanche
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        paddingHorizontal: 5,
    },
    navButton: {
        flex: 1, 
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 5,
    },
    navText: {
        fontSize: 10,
        color: '#7f8c8d', // Couleur neutre
        marginTop: 4,
    },
    activeText: {
        fontWeight: 'bold',
        color: '#2e78b7', // Couleur principale (Active)
    }
});