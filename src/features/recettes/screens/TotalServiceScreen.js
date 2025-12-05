import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import TopBar from '../../shared/ui/TopBar';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/Ionicons';
// ⚠️ ASSUREZ-VOUS QUE LE CHEMIN D'IMPORTATION EST CORRECT
import DateTimePicker from '@react-native-community/datetimepicker'; 

import { MOCK_RECETTES } from '../../../data/mockData'; 

// Services disponibles (doit correspondre aux catégories dans MOCK_RECETTES)
const SERVICES_DISPONIBLES = [
    { label: "Choisir un service...", value: 'DEFAULT' },
    { label: "Vente", value: 'Vente' },
    { label: "Abonnement", value: 'Abonnement' },
    { label: "Prestation", value: 'Prestation' },
];

// Fonction pour formater la date en 'AAAA-MM-JJ'
const formatDate = (date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
};

const TotalServiceScreen = () => {
    // États de filtrage
    const [selectedService, setSelectedService] = useState('DEFAULT');
    const [dateDebut, setDateDebut] = useState(''); 
    const [dateFin, setDateFin] = useState('');
    
    // États du DatePicker
    const [show, setShow] = useState(false); 
    const [currentDateField, setCurrentDateField] = useState(null); 
    const [currentDateValue, setCurrentDateValue] = useState(new Date()); 

    const [totalService, setTotalService] = useState(0);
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

        if (event.type === 'set') { 
            const formattedDate = formatDate(newDate);

            if (currentDateField === 'debut') {
                setDateDebut(formattedDate);
            } else if (currentDateField === 'fin') {
                setDateFin(formattedDate);
            }
        }
    };
    // ------------------------------------


    // --- Fonction pour calculer le Total par Service (MODIFIÉE) ---
    const calculerTotalParService = () => {
        if (selectedService === 'DEFAULT') {
            setTotalService(0); 
            return;
        }

        setIsLoading(true);
        
        // Convertir les dates pour la comparaison
        const start = dateDebut ? new Date(dateDebut) : null;
        const end = dateFin ? new Date(dateFin) : null;

        setTimeout(() => {
            let filteredRecettes = MOCK_RECETTES;

            // 1. Filtrer par Service
            filteredRecettes = MOCK_RECETTES.filter(r => r.categorie === selectedService);
            
            // 2. Filtrer par Date (si au moins une date est fournie)
            if (start || end) {
                filteredRecettes = filteredRecettes.filter(recette => {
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
            
            // 3. Calcul
            const total = filteredRecettes.reduce((sum, recette) => sum + recette.montant, 0);
            
            setTotalService(total);
            setIsLoading(false);
        }, 500);
    };

    // Recalculer le total lorsque le service, la date de début ou la date de fin changent
    useEffect(() => {
        calculerTotalParService();
    }, [selectedService, dateDebut, dateFin]);


    return (
        <View style={styles.container}>
            <TopBar title="Total par Service" />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.card}>
                    <Icon name="funnel-outline" size={50} color="#3498db" style={styles.iconStyle} />
                    <Text style={styles.title}>Filtrer le Revenu par Catégorie</Text>
                    
                    {/* Champ Date Début (AVEC SÉLECTEUR) */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date Début</Text>
                        <TouchableOpacity style={styles.datePickerInput} onPress={() => showPicker('debut')}>
                            <Text style={dateDebut ? styles.dateText : styles.placeholderText}>
                                {dateDebut || "Choisir la date de début"}
                            </Text>
                            <Icon name="calendar-outline" size={20} color="#2e78b7" />
                        </TouchableOpacity>
                    </View>
                    
                    {/* Champ Date Fin (AVEC SÉLECTEUR) */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date Fin</Text>
                        <TouchableOpacity style={styles.datePickerInput} onPress={() => showPicker('fin')}>
                            <Text style={dateFin ? styles.dateText : styles.placeholderText}>
                                {dateFin || "Choisir la date de fin"}
                            </Text>
                            <Icon name="calendar-outline" size={20} color="#2e78b7" />
                        </TouchableOpacity>
                    </View>

                    {/* Champ Service (Picker) */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Sélectionner le Service</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={selectedService}
                                onValueChange={(itemValue) => setSelectedService(itemValue)}
                            >
                                {SERVICES_DISPONIBLES.map(service => (
                                    <Picker.Item 
                                        key={service.value} 
                                        label={service.label} 
                                        value={service.value} 
                                    />
                                ))}
                            </Picker>
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={styles.validateButton} 
                        onPress={calculerTotalParService}
                        disabled={isLoading || selectedService === 'DEFAULT'}
                    >
                        {isLoading ? (
                            <Text style={styles.validateText}>Chargement...</Text>
                        ) : (
                            <Text style={styles.validateText}>Calculer le Total</Text>
                        )}
                    </TouchableOpacity>

                    {/* Résultat */}
                    <View style={styles.resultBox}>
                        <Text style={styles.resultLabel}>
                            Total pour {selectedService !== 'DEFAULT' ? selectedService : 'Service choisi'} :
                        </Text>
                        <Text style={styles.resultAmount}>
                            {totalService.toFixed(2)} FC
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

export default TotalServiceScreen;

// --- STYLES ---

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa' },
    scrollContent: { padding: 10, alignItems: 'center' },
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
    // NOUVEAUX STYLES POUR LE SÉLECTEUR DE DATE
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
    // FIN DES NOUVEAUX STYLES
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    validateButton: {
        backgroundColor: '#3498db', // Bleu différent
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
        borderLeftColor: '#3498db', // Bleu différent
    },
    resultLabel: {
        fontSize: 18,
        color: '#555',
    },
    resultAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#3498db', // Bleu différent
        marginTop: 5,
    },
});