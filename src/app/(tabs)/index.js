import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { getPlayers } from "../../api/api";
import PlayerCard from "../../componets/playerCard";
import Titre from "../../componets/titre";

import {
  getDonnees,
  toggleCapture,
  toggleEquipe,
} from "../../api/storage";

// Liste des postes
const POSTES = [
    "Tous",
    "Meneur",
    "Arrière",
    "Ailier",
    "Ailier fort",
    "Pivot",
];

// Composant pour afficher un bouton de filtre
function BoutonFiltre({ texte, actif, onPress }) {
    return (
        <Pressable
            onPress={onPress}
            style={[
                styles.boutonFiltre,
                actif && styles.boutonActif,
            ]}
        >
            <Text
                style={[
                    styles.texteFiltre,
                    actif && styles.texteActif,
                ]}
            >
                {texte}
            </Text>
        </Pressable>
    );
}

export default function Index() {
    const [recherche, setRecherche] = useState("");
    const [joueurs, setJoueurs] = useState([]);

    // Données sauvegardées
    const [donnees, setDonnees] = useState({
        captures: [],
        equipe: [],
    });

    const { captures, equipe } = donnees;

    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    // Filtres
    const [filtreCapture, setFiltreCapture] = useState("Tous");
    const [filtrePoste, setFiltrePoste] = useState("Tous");
    const [filtreEquipe, setFiltreEquipe] = useState("Toutes");

    const [filtresOuverts, setFiltresOuverts] = useState(false);

    // Récupérer les joueurs depuis TheSportsDB
    useEffect(() => {
        async function chargerJoueurs() {
            try {
                const data = await getPlayers();
                setJoueurs(data);
            } catch (error) {
                console.error(error);
                setErreur("Impossible de récupérer les joueurs");
            } finally {
                setChargement(false);
            }
        }

        chargerJoueurs();
    }, []);

    // Récupérer les données sauvegardées
    // à chaque retour sur l'accueil
    useFocusEffect(
        useCallback(() => {
            let actif = true;

            async function chargerDonnees() {
                try {
                    const data = await getDonnees();

                    if (actif) {
                        setDonnees(data);
                    }
                } catch (error) {
                    console.error(error);

                    if (actif) {
                        Alert.alert(
                            "Erreur",
                            "Impossible de charger la sauvegarde"
                        );
                    }
                }
            }

            chargerDonnees();

            return () => {
                actif = false;
            };
        }, [])
    );

    // Capturer ou retirer un joueur
    async function handleCapture(id) {
        try {
            const data = await toggleCapture(id);
            setDonnees(data);
        } catch (error) {
            console.error(error);
            Alert.alert("Erreur", "Capture non sauvegardée");
        }
    }

    // Ajouter ou retirer un joueur de mon équipe
    async function handleEquipe(player) {
        try {
            const data = await toggleEquipe(player);
            setDonnees(data);
        } catch (error) {
            console.error(error);
            Alert.alert("Erreur", "Équipe non sauvegardée");
        }
    }

    // Récupérer les équipes sans doublons
    const equipes = [
        "Toutes",
        ...new Set(
            joueurs.map((joueur) => joueur.team).filter(Boolean)
        ),
    ];

    // Appliquer les filtres
    const joueursFiltres = joueurs.filter((joueur) => {
        const correspondRecherche = joueur.name
            .toLowerCase()
            .includes(recherche.toLowerCase());

        const correspondCapture =
            filtreCapture === "Tous" ||
            (filtreCapture === "Capturés" &&
                captures.includes(joueur.id)) ||
            (filtreCapture === "Non capturés" &&
                !captures.includes(joueur.id));

        const correspondPoste =
            filtrePoste === "Tous" ||
            joueur.type === filtrePoste;

        const correspondEquipe =
            filtreEquipe === "Toutes" ||
            joueur.team === filtreEquipe;

        return (
            correspondRecherche &&
            correspondCapture &&
            correspondPoste &&
            correspondEquipe
        );
    });

    // Réinitialiser les filtres
    const resetFiltres = () => {
        setRecherche("");
        setFiltreCapture("Tous");
        setFiltrePoste("Tous");
        setFiltreEquipe("Toutes");
    };

    return (
        <View style={styles.container}>

            <Titre texte="HOOP" />

            {/* Barre de recherche */}
            <TextInput
                style={styles.recherche}
                placeholder="Rechercher un joueur..."
                value={recherche}
                onChangeText={setRecherche}
            />

            {/* Menu déroulant des filtres */}
            <View style={styles.menuFiltres}>

                <Pressable
                    style={styles.headerFiltres}
                    onPress={() =>
                        setFiltresOuverts((prev) => !prev)
                    }
                >
                    <View style={styles.titreMenu}>
                        <Ionicons
                            name="options-outline"
                            size={22}
                            color="#F08030"
                        />

                        <Text style={styles.titreFiltre}>
                            Filtres
                        </Text>
                    </View>

                    <Ionicons
                        name={
                            filtresOuverts
                                ? "chevron-up"
                                : "chevron-down"
                        }
                        size={24}
                        color="#F08030"
                    />
                </Pressable>

                {filtresOuverts && (
                    <View style={styles.contenuFiltres}>

                        {/* Filtre par capture */}
                        <Text style={styles.label}>
                            Capture
                        </Text>

                        <View style={styles.filtres}>
                            {[
                                "Tous",
                                "Capturés",
                                "Non capturés",
                            ].map((item) => (
                                <BoutonFiltre
                                    key={item}
                                    texte={item}
                                    actif={filtreCapture === item}
                                    onPress={() =>
                                        setFiltreCapture(item)
                                    }
                                />
                            ))}
                        </View>

                        {/* Filtre par poste */}
                        <Text style={styles.label}>
                            Poste
                        </Text>

                        <View style={styles.filtres}>
                            {POSTES.map((poste) => (
                                <BoutonFiltre
                                    key={poste}
                                    texte={poste}
                                    actif={filtrePoste === poste}
                                    onPress={() =>
                                        setFiltrePoste(poste)
                                    }
                                />
                            ))}
                        </View>

                        {/* Filtre par équipe */}
                        <Text style={styles.label}>
                            Équipe
                        </Text>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.scrollFiltres}
                            contentContainerStyle={
                                styles.filtresEquipes
                            }
                        >
                            {equipes.map((nomEquipe) => (
                                <BoutonFiltre
                                    key={nomEquipe}
                                    texte={nomEquipe}
                                    actif={
                                        filtreEquipe === nomEquipe
                                    }
                                    onPress={() =>
                                        setFiltreEquipe(nomEquipe)
                                    }
                                />
                            ))}
                        </ScrollView>

                        {/* Réinitialiser */}
                        <Pressable
                            style={styles.boutonReset}
                            onPress={resetFiltres}
                        >
                            <Text style={styles.reset}>
                                Réinitialiser les filtres
                            </Text>
                        </Pressable>

                    </View>
                )}
            </View>

            <Text style={styles.resultats}>
                {joueursFiltres.length} joueur(s) trouvé(s)
            </Text>

            {/* Affichage des joueurs */}
            {chargement ? (

                <View style={styles.chargement}>
                    <ActivityIndicator
                        size="large"
                        color="#F08030"
                    />

                    <Text style={styles.message}>
                        Chargement des joueurs...
                    </Text>
                </View>

            ) : erreur ? (

                <Text style={styles.erreur}>
                    {erreur}
                </Text>

            ) : (

                <FlatList
                    data={joueursFiltres}
                    numColumns={2}
                    columnWrapperStyle={styles.colonnes}
                    keyExtractor={(item) => item.id}
                    extraData={donnees}
                    renderItem={({ item }) => (
                        <PlayerCard
                            player={item}

                            captured={captures.includes(item.id)}
                            onToggleCapture={() =>
                                handleCapture(item.id)
                            }

                            inTeam={equipe.some(
                                (joueur) => joueur.id === item.id
                            )}
                            onToggleTeam={() =>
                                handleEquipe(item)
                            }
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.liste}
                    ListEmptyComponent={
                        <Text style={styles.message}>
                            Aucun joueur à afficher
                        </Text>
                    }
                />

            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#F8F5EF",
    },

    recherche: {
        borderWidth: 1,
        borderColor: "#CCCCCC",
        backgroundColor: "#FFFFFF",
        borderRadius: 8,
        padding: 10,
        marginVertical: 15,
    },

    menuFiltres: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 12,
        padding: 12,
        marginBottom: 15,
    },

    headerFiltres: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    titreMenu: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    titreFiltre: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#222222",
    },

    contenuFiltres: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: "#DDDDDD",
    },

    label: {
        fontSize: 14,
        fontWeight: "bold",
        marginBottom: 8,
        color: "#333333",
    },

    filtres: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        marginBottom: 15,
    },

    filtresEquipes: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    scrollFiltres: {
        flexGrow: 0,
        marginBottom: 10,
    },

    boutonFiltre: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },

    boutonActif: {
        backgroundColor: "#F08030",
        borderColor: "#F08030",
    },

    texteFiltre: {
        color: "#555555",
        fontSize: 13,
    },

    texteActif: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },

    boutonReset: {
        borderWidth: 1,
        borderColor: "#F08030",
        borderRadius: 8,
        padding: 10,
        alignItems: "center",
        marginTop: 10,
    },

    reset: {
        color: "#F08030",
        fontWeight: "bold",
    },

    compteur: {
        fontWeight: "bold",
        marginBottom: 5,
    },

    resultats: {
        color: "#777777",
        fontSize: 12,
        marginBottom: 15,
    },

    liste: {
        gap: 12,
        paddingBottom: 20,
    },

    message: {
        textAlign: "center",
        marginTop: 30,
    },

    colonnes: {
        justifyContent: "space-between",
    },

    chargement: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    erreur: {
        color: "red",
        textAlign: "center",
        marginTop: 30,
    },
});