import React, { createContext, useState, useEffect, useContext } from 'react';
// Importation UNIQUE du client et des fonctions du service
// 🚨 VÉRIFIEZ CE CHEMIN RELATIF DANS VOTRE PROJET
import { 
    supabase, 
    signInWithPassword, 
    signOut, 
    getTravailleurProfile, 
} from '../services/serviceSuperbase'; // Chemin conservé pour l'exemple

// Simulation d'Alert pour cet environnement de compilation 
const Alert = {
    alert: (title, message) => console.log(`[ALERTE] ${title}: ${message}`)
};

// Crée le contexte d'authentification
const AuthContext = createContext();

// Hook personnalisé pour l'utilisation facile du contexte
export const useAuth = () => useContext(AuthContext);

// Fournisseur de contexte pour envelopper l'application
export const AuthProvider = ({ children }) => {
    // L'utilisateur Supabase (UID, Email)
    const [user, setUser] = useState(null); 
    // Le profil personnalisé du travailleur (agence_id, is_admin, etc.)
    const [profile, setProfile] = useState(null); 
    const [session, setSession] = useState(null);
    // Indique si le chargement initial (session + profil) est terminé
    const [loading, setLoading] = useState(true); 

    // Fonction pour charger le profil du travailleur après connexion
    const loadProfile = async (userId) => {
        try {
            const travailleurProfile = await getTravailleurProfile(userId);
            setProfile(travailleurProfile);
            
            // Log de débogage pour le cas où le profil manque
            if (!travailleurProfile) {
                console.warn(`[DEBUG] Utilisateur ${userId} connecté mais profil 'travailleur' manquant.`);
            }
            return travailleurProfile;
        } catch (e) {
            console.error("Erreur critique lors du chargement du profil:", e);
            setProfile(null);
            return null;
        }
    };

    // Gère le chargement initial et les écouteurs de changements d'état
    useEffect(() => {
        // Chargement de la session persistante
        const loadInitialSession = async () => {
             // Tente de récupérer la session persistante existante
            try {
                const { data: { session: initialSession } } = await supabase.auth.getSession();
                
                if (initialSession && initialSession.user) {
                    setUser(initialSession.user);
                    setSession(initialSession);
                    // 🚨 ON DOIT ATTENDRE LE PROFIL ICI AUSSI !
                    await loadProfile(initialSession.user.id); 
                }
            } catch (e) {
                console.error("Erreur lors du chargement initial de la session:", e);
            } finally {
                // 🚨 GARANTIE : Le chargement initial est terminé quoi qu'il arrive
                setLoading(false); 
            }
        };
        
        loadInitialSession();

        // 🚨 Écouteur de changement d'état d'authentification de Supabase
        const { data: authListener } = supabase.auth.onAuthStateChange(
            // 🚨 Rendre la fonction ASYNCHRONE pour utiliser await
            async (event, session) => {
                const currentUser = session?.user ?? null;
                setSession(session);
                setUser(currentUser);
                
                // Si l'utilisateur vient de se connecter, on charge son profil
                if (event === 'SIGNED_IN' && currentUser) {
                    setLoading(true); // Active le loading pendant le temps de chargement du profil
                    // 🚨 CORRECTION CRUCIALE : on attend la fin du chargement du profil
                    await loadProfile(currentUser.id); 
                    setLoading(false); // On désactive le loading après le chargement du profil
                } 
                // Si l'utilisateur se déconnecte, on réinitialise
                else if (event === 'SIGNED_OUT') {
                    setProfile(null); 
                    setLoading(false);
                } else if (event === 'INITIAL_SESSION' && currentUser) {
                    // Si on était en loading et qu'une session est détectée, on met à jour
                    await loadProfile(currentUser.id);
                    setLoading(false);
                } else if (event === 'INITIAL_SESSION' && !currentUser) {
                    // Si on était en loading et aucune session (non connecté), on désactive
                    setLoading(false);
                }
            }
        );

        // Fonction de nettoyage
        return () => {
            if (authListener) {
                authListener.subscription.unsubscribe();
            }
        };
    }, []);

    const signIn = async (email, password) => { 
        setLoading(true); // Active le chargement
        try {
            const data = await signInWithPassword(email, password); 
            // NOTE: Le setLoading(false) est géré par l'écouteur onAuthStateChange (SIGNED_IN)
            return data;
        } catch (error) {
            console.error("Échec de connexion Supabase:", error);
            setLoading(false); // Désactiver le chargement en cas d'échec
            Alert.alert("Échec de la Connexion", error.message);
            throw error;
        }
    };
    
    const handleSignOut = async () => {
        setLoading(true);
        try {
            await signOut();
        } catch (error) {
            Alert.alert("Erreur de Déconnexion", error.message);
        } finally {
            setLoading(false);
        }
    };

    const value = {
        user,
        profile,
        session,
        loading,
        signIn,
        signOut: handleSignOut,
        // CRUCIAL: Seuls les utilisateurs avec un profil sont considérés authentifiés
        isAuthenticated: !!user && !!profile, 
        isAdmin: profile?.is_admin === true, 
        agenceId: profile?.agence_id, 
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};