import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    ScrollView, 
    TextInput,
    Alert // Importé de 'react-native'
} from 'react-native';

// 🚨 IMPORTATION CRITIQUE : Importez le hook réel de votre contexte d'authentification
// Assurez-vous que le chemin est correct pour votre structure de fichiers (par exemple, '../../context/AuthContext').

// Importation d'Icônes (nécessite l'installation du package 'react-native-vector-icons')
import Icon from 'react-native-vector-icons/Ionicons'; 
import { useAuth } from '../../../context/AuthContext';

// ----------------------------------------------------------------
// --- COMPOSANTS PARTAGÉS (INPUT et BUTTON) ---
// ----------------------------------------------------------------

/**
 * Composant Input Simulé avec fonction de bascule de mot de passe (icône œil)
 */
const Input = ({ 
    placeholder, 
    value, 
    onChangeText, 
    keyboardType = 'default', 
    autoCapitalize = 'sentences',
    isPassword = false // Prop pour identifier un champ de mot de passe
}) => {
    const [isSecure, setIsSecure] = useState(isPassword);
    const iconName = isSecure ? 'eye-off-outline' : 'eye-outline';
    const secureProp = isPassword ? isSecure : false;

    return (
        <View style={styles.inputContainer}>
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                secureTextEntry={secureProp} 
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                placeholderTextColor="#999"
                autoComplete={isPassword ? 'password-new' : 'off'} 
            />
            {isPassword && (
                <TouchableOpacity 
                    style={styles.eyeButton} 
                    onPress={() => setIsSecure(!isSecure)} // Bascule l'état
                >
                    <Icon name={iconName} size={20} color="#999" />
                </TouchableOpacity>
            )}
        </View>
    );
};

/**
 * Composant Button Simulé
 */
const Button = ({ title, onPress, disabled = false }) => (
    <TouchableOpacity
        style={[styles.button, disabled && styles.buttonDisabled]}
        onPress={onPress}
        disabled={disabled}
    >
        <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
);

// ----------------------------------------------------------------
// --- COMPOSANT PRINCIPAL DE CONNEXION (LOGIQUE RÉELLE) ---
// ----------------------------------------------------------------

const LoginScreen = () => {
    // 1. Obtient la fonction signIn du contexte
    const { signIn } = useAuth(); 
    
    // CHANGEMENT : Remplacement de 'username' par 'email' pour Supabase Auth
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false); 

    // 2. FONCTION DE CONNEXION RÉELLE (ASYNCHRONE)
    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs.");
            return;
        }

        setIsLoading(true);
        
        try {
            // Appel direct à la fonction signIn du AuthContext (qui appelle Supabase)
            // CHANGEMENT : Appel avec (email, password)
            await signIn(email, password); 
            
            // Si l'appel réussit, le AuthContext bascule automatiquement vers l'écran Dashboard.
            
        } catch (error) {
            // L'erreur Invalid login credentials est gérée ici.
            console.error("Échec de connexion Supabase:", error);
            // Laissez le AuthContext afficher l'alerte pour une gestion centralisée.
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.keyboardContainer}> 
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.title}>Connexion Sécurisée</Text>

                <Input 
                    placeholder="Adresse E-mail" // CHANGEMENT : Placeholder mis à jour
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address" // CHANGEMENT : Type de clavier pour email
                    autoCapitalize="none"
                />
                <Input 
                    placeholder="Mot de passe" 
                    value={password}
                    onChangeText={setPassword}
                    isPassword={true} 
                />

                <Button
                    title={isLoading ? "Vérification..." : "Se connecter"}
                    onPress={handleLogin}
                    disabled={isLoading}
                />
                
            </ScrollView>
        </View>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({
    keyboardContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    // Conteneur du ScrollView: assure un centrage parfait et prend tout l'espace disponible
    container: {
        flexGrow: 1,
        justifyContent: 'center', 
        alignItems: 'center',
        paddingHorizontal: 40,
        backgroundColor: '#fff',
        minHeight: '100%', 
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 40,
        textAlign: 'center',
        color: '#333',
    },
    // --- Styles pour le CustomInput ---
    inputContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        marginBottom: 15,
    },
    input: {
        flex: 1, 
        height: 50,
        paddingHorizontal: 15,
        fontSize: 16,
        color: '#333',
    },
    eyeButton: {
        padding: 10,
    },
    // --- Styles pour le CustomButton ---
    button: {
        width: '100%',
        backgroundColor: '#2e78b7',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonDisabled: {
        backgroundColor: '#95a5a6',
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    // --- Styles pour les liens ---
    links: {
        marginTop: 30,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        maxWidth: 300,
    },
    linkText: {
        color: '#2e78b7',
        fontSize: 14,
    },
});