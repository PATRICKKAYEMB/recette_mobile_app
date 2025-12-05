import React, { useState, useMemo } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Platform } from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker'; 

// --- Importations nécessaires pour les filtres ---
import { Picker } from '@react-native-picker/picker'; 
import TopBar from "../../shared/ui/TopBar";


// --- Données Mock Dépenses Mises à Jour (ajout de Catégorie) ---
const dummyDepenses = [
  { id: '1', service: 'Électricité', montant: 500, categorie: 'Maison', description: 'Facture novembre', date: '2025-11-01' },
  { id: '2', service: 'Internet', montant: 800, categorie: 'Abonnement', description: 'Abonnement mensuel', date: '2025-11-02' },
  { id: '3', service: 'Fournitures', montant: 1200, categorie: 'Bureau', description: 'Papeterie et stylos', date: '2025-11-15' },
  { id: '4', service: 'Loyer', montant: 4000, categorie: 'Maison', description: 'Loyer du mois', date: '2025-11-20' },
];

const categoriesDepenseUniques = ["Toutes", "Maison", "Abonnement", "Bureau"];

// Fonction utilitaire pour formater une date en chaîne 'AAAA-MM-JJ'
const formatDateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Composant pour l'en-tête du tableau (Adapté aux dépenses)
const TableHeader = () => (
  <View style={styles.tableHeader}>
    <Text style={[styles.headerCell, { flex: 1.5 }]}>Service</Text>
    <Text style={[styles.headerCell, { flex: 2 }]}>Description</Text>
    <Text style={[styles.headerCell, { flex: 1.2, textAlign: 'right' }]}>Montant</Text>
    <Text style={[styles.headerCell, { flex: 1.2, textAlign: 'right' }]}>Date</Text>
  </View>
);


const DepensesListScreen = ({ navigation }) => {

  // --- État pour les Filtres (Date et Catégorie) ---
  const [dateDebut, setDateDebut] = useState(new Date(2025, 10, 1)); // Nov 1
  const [dateFin, setDateFin] = useState(new Date(2025, 11, 31));   // Dec 31
  const [categorieSelectionnee, setCategorieSelectionnee] = useState('Toutes'); 

  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [currentPickerTarget, setCurrentPickerTarget] = useState('debut'); 

  // --- Logique du Date Picker ---
  const showPicker = (target) => {
    setCurrentPickerTarget(target);
    setIsPickerVisible(true);
  };

  const handleDateChange = (event, selectedDate) => {
    setIsPickerVisible(Platform.OS === 'ios');
    if (selectedDate) {
      if (currentPickerTarget === 'debut') {
        setDateDebut(selectedDate);
      } else {
        setDateFin(selectedDate);
      }
    }
  };

  // --- Logique de Filtrage ---
  const depensesFiltrees = useMemo(() => {
    const dateDebutStr = formatDateToString(dateDebut);
    const dateFinStr = formatDateToString(dateFin);

    return dummyDepenses.filter(depense => {
      // 1. Filtrage par Catégorie (note: 'categorie' a été ajouté aux mocks)
      const matchCategorie = categorieSelectionnee === 'Toutes' || depense.categorie === categorieSelectionnee;
      
      // 2. Filtrage par Date
      const matchDate = depense.date >= dateDebutStr && depense.date <= dateFinStr;
      
      return matchCategorie && matchDate;
    });
  }, [dateDebut, dateFin, categorieSelectionnee]);


  return (
    <View style={styles.container}>
      <TopBar title="Liste des Dépenses" />

      {/* --- Section de Filtrage (Design Recettes) --- */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filtrer les dépenses </Text>
        
        {/* Filtre par Date */}
        <View style={styles.dateFilterGroup}>
            {/* Date de Début */}
            <TouchableOpacity style={styles.dateInputContainer} onPress={() => showPicker('debut')}>
                <Text style={styles.label}>Début:</Text>
                <View style={styles.dateDisplay}>
                    <Text style={styles.dateText}>{formatDateToString(dateDebut)}</Text>
                </View>
            </TouchableOpacity>

            {/* Date de Fin */}
            <TouchableOpacity style={styles.dateInputContainer} onPress={() => showPicker('fin')}>
                <Text style={styles.label}>Fin:</Text>
                <View style={styles.dateDisplay}>
                    <Text style={styles.dateText}>{formatDateToString(dateFin)}</Text>
                </View>
            </TouchableOpacity>
        </View>

        {/* Filtre par Catégorie (Picker) */}
        <View style={styles.pickerCategoryContainer}>
            <Text style={styles.label}>Sélectionner la Catégorie:</Text>
            <View style={styles.pickerWrapper}>
                <Picker
                    selectedValue={categorieSelectionnee}
                    onValueChange={(itemValue, itemIndex) =>
                        setCategorieSelectionnee(itemValue)
                    }
                    style={styles.pickerStyle}
                    itemStyle={Platform.OS === 'android' ? styles.pickerItemStyleAndroid : null}
                >
                    {categoriesDepenseUniques.map((cat) => (
                        <Picker.Item 
                            key={cat} 
                            label={cat} 
                            value={cat} 
                            color={cat === 'Toutes' ? '#7f8c8d' : '#34495e'}
                        />
                    ))}
                </Picker>
            </View>
        </View>
      </View>
      {/* --------------------------- */}
      
      {/* Date Picker Component */}
      {isPickerVisible && (
        <DateTimePicker
          value={currentPickerTarget === 'debut' ? dateDebut : dateFin}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      <TableHeader />

      <FlatList
        data={depensesFiltrees} // Utilisation des données FILTRÉES
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            // Action de modification/détail de la dépense
            onPress={() => navigation.navigate("DepenseUpdate", { depense: item })}
            style={styles.tableRow} // Style de ligne de tableau
          >
            {/* Cellules de données alignées avec TableHeader */}
          
            <Text style={[styles.dataCell, { flex: 1.5 }]}>{item.service}</Text>
            <Text style={[styles.dataCell, { flex: 2, color: '#555' }]}>{item.description}</Text>
            <Text style={[styles.dataCell, { flex: 1.2, textAlign: 'right', fontWeight: 'bold', color: '#e74c3c' }]}>
              {item.montant} FC
            </Text>
            <Text style={[styles.dataCell, { flex: 1.2, textAlign: 'right' }]}>{item.date}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
            <Text style={styles.noResultsText}>Aucune dépense trouvée pour les filtres sélectionnés.</Text>
        )}
      />

     
      
    
    </View>
  );
};

// Exporter le composant
export default DepensesListScreen;

// --- Styles Unifiés (Recettes + Dépenses) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 80, 
  },
  
  // --- Styles de Filtrage (Identique aux recettes) ---
  filterSection: {
    marginTop:40,
    padding: 15,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10,
  },
  filterTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
      color: '#34495e',
  },
  dateFilterGroup: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
  },
  dateInputContainer: {
      flex: 1,
      marginRight: 10,
  },
  label: {
      fontSize: 12,
      color: '#7f8c8d',
      marginBottom: 2,
  },
  dateDisplay: {
      borderWidth: 1,
      borderColor: '#3498db', 
      padding: 10,
      borderRadius: 5,
      backgroundColor: '#ecf0f1',
      alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },

  // Styles du Picker de Catégorie (Identique aux recettes)
  pickerCategoryContainer: {
    marginTop: 10,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 5,
    overflow: 'hidden', 
    backgroundColor: '#fff',
    height: Platform.OS === 'android' ? 50 : 150, 
    justifyContent: 'center', 
  },
  pickerStyle: {
    width: '100%',
    height: Platform.OS === 'ios' ? 150 : 'auto', 
  },
  pickerItemStyleAndroid: {
    fontSize: 14,
    color: '#34495e',
  },

  // --- Styles de Tableau (Identique aux recettes, sauf le montant en rouge) ---
  tableHeader: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#e74c3c', // Rouge pour les dépenses
    borderBottomWidth: 1,
    borderBottomColor: '#c0392b',
    marginHorizontal: 10,
    borderRadius: 5,
  },
  headerCell: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff', 
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 0, 
    alignItems: 'center',
    shadowColor: 'transparent',
    elevation: 0,
  },
  dataCell: {
    fontSize: 13,
    color: '#333',
    paddingHorizontal: 4,
  },
  noResultsText: {
    textAlign: 'center',
    padding: 20,
    fontSize: 16,
    color: '#7f8c8d',
  },

  // Style du Bouton Flottant (Identique à l'addButton des recettes)
  addButton: {
    position: "absolute",
    bottom: 30,
    right: 30,
    backgroundColor: "#e74c3c", // Couleur des dépenses
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});