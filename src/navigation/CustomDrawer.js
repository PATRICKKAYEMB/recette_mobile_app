import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';

import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

// Composant pour un groupe de navigation extensible
const DrawerGroup = ({ title, children, isExpanded, onToggle }) => (
  <>
    <TouchableOpacity style={styles.groupHeader} onPress={onToggle}>
        <Text style={styles.groupTitle}>{title}</Text>
        <Icon 
            name={isExpanded ? "chevron-up" : "chevron-down"} 
            size={18} 
            color="#333" 
        />
    </TouchableOpacity>
    {isExpanded && <View style={styles.groupContent}>{children}</View>}
  </>
);


export default function CustomDrawer(props) {
    const navigation = useNavigation()
    const [isRecettesExpanded, setIsRecettesExpanded] = useState(false);
    const [isDepensesExpanded, setIsDepensesExpanded] = useState(false);

    // Fonction pour naviguer vers une Stack et un écran spécifique à l'intérieur
    const handleNavigation = (stackName, screenName) => {
        // Ferme le tiroir après la navigation
        props.navigation.closeDrawer(); 
        props.navigation.navigate(stackName, { screen: screenName });
    };

    // --- LOGIQUE DE DÉCONNEXION ---
    const handleLogout = () => {
        // Dans une application réelle, vous appelleriez ici une fonction d'API/Auth
        Alert.alert(
            "Déconnexion",
            "Êtes-vous sûr de vouloir vous déconnecter ?",
            [
                {
                    text: "Annuler",
                    style: "cancel"
                },
                { 
                    text: "Oui, Se Déconnecter", 
                    onPress: () => {
                        console.log("Déconnexion simulée. Retour à l'écran de connexion.");
                        // props.navigation.navigate('AuthStack'); // Exemple de navigation vers l'écran d'authentification
                        
                        // Simulation de la déconnexion réussie
                        navigation.navigate('login');
                        props.navigation.closeDrawer(); 
                    },
                    style: "destructive"
                }
            ]
        );
    };


    return (
        <View style={styles.container}>

             <View style={styles.containerLogo}>
                    <Text style={styles.logo}>THE BEST</Text>
             </View>
            <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollViewContent}>

               
                
                {/* -------------------- SECTION RECETTES -------------------- */}
                <DrawerGroup
                    title="Recettes"
                    isExpanded={isRecettesExpanded}
                    onToggle={() => setIsRecettesExpanded(!isRecettesExpanded)}
                >
                    {/* Lien 1 : Voir la liste */}
                    <TouchableOpacity 
                        style={styles.subItem}
                        onPress={() => handleNavigation('RecettesNav', 'RecettesList')}
                    >
                        <Icon name="list-outline" size={20} color="#2e78b7" style={styles.subItemIcon} />
                        <Text style={styles.subItemText}>Voir les Recettes</Text>
                    </TouchableOpacity>
                    
                    {/* Lien 2 : Créer une nouvelle recette */}
                    <TouchableOpacity 
                        style={styles.subItem}
                        onPress={() => handleNavigation('RecettesNav', 'RecetteCreate')}
                    >
                        <Icon name="add-circle-outline" size={20} color="#2e78b7" style={styles.subItemIcon} />
                        <Text style={styles.subItemText}>Créer une Recette</Text>
                    </TouchableOpacity>
                </DrawerGroup>
                
                {/* -------------------- SECTION DÉPENSES -------------------- */}
                <DrawerGroup
                    title="Dépenses"
                    isExpanded={isDepensesExpanded}
                    onToggle={() => setIsDepensesExpanded(!isDepensesExpanded)}
                >
                    {/* Lien 1 : Voir la liste */}
                    <TouchableOpacity 
                        style={styles.subItem}
                        onPress={() => handleNavigation('DepensesNav', 'DepensesList')}
                    >
                        <Icon name="list-outline" size={20} color="#e74c3c" style={styles.subItemIcon} />
                        <Text style={styles.subItemText}>Voir les Dépenses</Text>
                    </TouchableOpacity>

                    {/* Lien 2 : Créer une nouvelle dépense */}
                    <TouchableOpacity 
                        style={styles.subItem}
                        onPress={() => handleNavigation('DepensesNav', 'DepenseCreate')}
                    >
                        <Icon name="remove-circle-outline" size={20} color="#e74c3c" style={styles.subItemIcon} />
                        <Text style={styles.subItemText}>Créer une Dépense</Text>
                    </TouchableOpacity>
                </DrawerGroup>

                <View style={styles.separator} />

                {/* -------------------- SECTION ANALYSE & RAPPORTS -------------------- */}
                <Text style={styles.analysisHeader}>Analyse & Rapports</Text>

                <TouchableOpacity 
                    style={styles.subItem}
                    onPress={() => props.navigation.navigate('TotalGeneral')}
                >
                    <Icon name="stats-chart-outline" size={20} color="#27ae60" style={styles.subItemIcon} />
                    <Text style={styles.subItemText}>1. Voir Total Général</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.subItem}
                    onPress={() => props.navigation.navigate('TotalService')}
                >
                    <Icon name="funnel-outline" size={20} color="#3498db" style={styles.subItemIcon} />
                    <Text style={styles.subItemText}>2. Total par Service</Text>
                </TouchableOpacity>

                <View style={styles.separator} />

                {/* Les autres liens du Drawer (gérés par DrawerItemList) */}
                <DrawerItemList {...props} /> 

            </DrawerContentScrollView>
            
            {/* -------------------- BOUTON DE DÉCONNEXION -------------------- */}
            <View style={styles.logoutSection}>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Icon name="log-out-outline" size={24} color="#e74c3c" />
                    <Text style={styles.logoutText}>Se déconnecter</Text>
                </TouchableOpacity>
            </View>

            {/* Pied de page ou version de l'application */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Version 1.0.0</Text>
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        // 🚨 Retrait du paddingTop: 60; la DrawerContentScrollView gère cela si elle est utilisée correctement.
    },
    scrollViewContent: {
        marginTop:50,
        paddingTop: 10, // Petit espace en haut
    },
    groupHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#f8f8f8',
    },
    groupTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    groupContent: {
        paddingVertical: 5,
        backgroundColor: '#fff',
    },
    subItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 25,
        backgroundColor: '#fcfcfc',
    },
    containerLogo:{
        alignItems:'center',
        marginTop:50,
        marginBottom:20,
    },
    logo:{
        alignItems:'center',
        color:'#2e78b7',
        fontSize:20,
        fontWeight:'bold',
    },
    subItemIcon: {
        marginRight: 10,
    },
    subItemText: {
        fontSize: 16,
        color: '#555',
    },
    separator: {
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        marginVertical: 10,
    },
    analysisHeader: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#95a5a6',
        paddingHorizontal: 15,
        marginBottom: 5,
    },
    // --- Nouveaux Styles Déconnexion ---
    logoutSection: {
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        backgroundColor: '#fdebeb', // Arrière-plan rouge clair
        borderRadius: 8,
        paddingHorizontal: 15,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#e74c3c',
        marginLeft: 10,
    },
    // --- Styles Pied de Page ---
    footer: {
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        alignItems: 'center',
    },
    footerText: {
        color: '#999',
        fontSize: 12,
    },
});