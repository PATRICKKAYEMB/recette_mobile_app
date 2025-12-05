import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import TopBar from '../../shared/ui/TopBar';
import { MOCK_RECETTES } from '../../../data/mockData'; 
import Icon from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker'; 

// --- Utilitaires de Date ---

// Fonction pour formater la date en 'AAAA-MM-JJ' (pour l'affichage et la comparaison)
const formatDate = (date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
};

const TotalGeneralScreen = () => {
    // États pour les dates formatées (string)
    const [dateDebut, setDateDebut] = useState(''); 
    const [dateFin, setDateFin] = useState('');
    
    // États pour le DateTimePicker natif
    const [show, setShow] = useState(false); // Gère l'affichage du sélecteur
    const [currentDateField, setCurrentDateField] = useState(null); // 'debut' ou 'fin'
    const [currentDateValue, setCurrentDateValue] = useState(new Date()); // Date passée au sélecteur
    
    const [totalGeneral, setTotalGeneral] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    
    // --- LOGIQUE DU SÉLECTEUR DE DATE ---
    const showPicker = (field) => {
        let initialDate = new Date();
        if (field === 'debut' && dateDebut) {
            initialDate = new Date(dateDebut);
        } else if (field === 'fin' && dateFin) {
            initialDate = new Date(dateFin);
        }

        setCurrentDateValue(initialDate);
        setCurrentDateField(field);
        setShow(true);
    };

    const onChange = (event, selectedDate) => {
        const newDate = selectedDate || currentDateValue;
        
        if (Platform.OS === 'android') {
            setShow(false);
        }

        if (event.type === 'set') { // Date confirmée
            const formattedDate = formatDate(newDate);

            if (currentDateField === 'debut') {
                setDateDebut(formattedDate);
            } else if (currentDateField === 'fin') {
                setDateFin(formattedDate);
            }
        }
    };
    // ------------------------------------

    // --- Fonction pour calculer le Total Général avec Filtrage ---
    const calculerTotalGeneral = () => {
        setIsLoading(true);

        const start = dateDebut ? new Date(dateDebut) : null;
        const end = dateFin ? new Date(dateFin) : null;

        setTimeout(() => {
            let filteredRecettes = MOCK_RECETTES;

            if (start || end) {
                
                filteredRecettes = MOCK_RECETTES.filter(recette => {
                    const recetteDate = new Date(recette.date);
                    
                    let passStart = true;
                    let passEnd = true;
                    
                    if (start) {
                        passStart = recetteDate >= start;
                    }
                    
                    if (end) {
                        const endOfDay = new Date(end);
                        endOfDay.setDate(endOfDay.getDate() + 1); 
                        passEnd = recetteDate < endOfDay;
                    }
                    
                    return passStart && passEnd;
                });
            }

            const total = filteredRecettes.reduce((sum, recette) => sum + recette.montant, 0);
            
            setTotalGeneral(total);
            setIsLoading(false);
        }, 500);
    };

    useEffect(() => {
        calculerTotalGeneral();
    }, []);


    return (
        <View style={styles.container}>
            <TopBar title="Total Général" />
            
            {/* 🚨 CHANGEMENT CLÉ: Le ScrollView prend tout l'espace restant grâce à flex: 1 */}
            <ScrollView contentContainerStyle={styles.scrollContent} style={styles.contentArea}>
                <View style={styles.card}>
                    <Icon name="stats-chart-outline" size={50} color="#2e78b7" style={styles.iconStyle} />
                    
                    <Text style={styles.title}>Calcul du Revenu Global</Text>

                    {/* Champ Date Début */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date Début</Text>
                        <TouchableOpacity style={styles.datePickerInput} onPress={() => showPicker('debut')}>
                            <Text style={dateDebut ? styles.dateText : styles.placeholderText}>
                                {dateDebut || "Choisir la date de début"}
                            </Text>
                            <Icon name="calendar-outline" size={20} color="#2e78b7" />
                        </TouchableOpacity>
                    </View>
                    
                    {/* Champ Date Fin */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date Fin</Text>
                        <TouchableOpacity style={styles.datePickerInput} onPress={() => showPicker('fin')}>
                            <Text style={dateFin ? styles.dateText : styles.placeholderText}>
                                {dateFin || "Choisir la date de fin"}
                            </Text>
                            <Icon name="calendar-outline" size={20} color="#2e78b7" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                        style={styles.validateButton} 
                        onPress={calculerTotalGeneral}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <Text style={styles.validateText}>Chargement...</Text>
                        ) : (
                            <Text style={styles.validateText}>Actualiser le Total</Text>
                        )}
                    </TouchableOpacity>

                    {/* Résultat */}
                    <View style={styles.resultBox}>
                        <Text style={styles.resultLabel}>Total Général des Recettes :</Text>
                        <Text style={styles.resultAmount}>
                            {totalGeneral.toFixed(2)} FC
                        </Text>
                    </View>

                </View>
            </ScrollView>
            
            {/* SÉLECTEUR DE DATE NATIF */}
            {show && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={currentDateValue}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'calendar' : 'default'} 
                    onChange={onChange}
                />
            )}

        </View>
    );
};

export default TotalGeneralScreen;

// --- Styles ---

const styles = StyleSheet.create({
    // 1. Le conteneur principal doit prendre tout l'écran
    container: { 
        flex: 1, 
        backgroundColor: '#f5f6fa' 
    },
    
    // 2. NOUVEAU STYLE: Le ScrollView prend l'espace restant (le "80%")
    contentArea: {
        flex: 1,
    },
    
    // Le contenu du ScrollView
    scrollContent: { 
        padding: 10, 
        alignItems: 'center',
        paddingBottom: 20, // Ajouter un peu de padding en bas si nécessaire
    },
    card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        width: '100%',
        maxWidth: 400,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 20,
    },
    iconStyle: {
        alignSelf: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginBottom: 20,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        marginBottom: 5,
        color: '#555',
    },
    datePickerInput: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        padding: 10,
        backgroundColor: '#fff',
        height: 45,
    },
    dateText: {
        color: '#333',
        fontSize: 16,
    },
    placeholderText: {
        color: '#999',
        fontSize: 16,
    },
    validateButton: {
        backgroundColor: '#2e78b7',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    validateText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resultBox: {
        marginTop: 25,
        padding: 15,
        backgroundColor: '#ecf0f1',
        borderRadius: 8,
        alignItems: 'center',
        borderLeftWidth: 5,
        borderLeftColor: '#27ae60',
    },
    resultLabel: {
        fontSize: 18,
        color: '#555',
    },
    resultAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#27ae60',
        marginTop: 5,
    },
});