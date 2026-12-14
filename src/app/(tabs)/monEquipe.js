import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {
    getDonnees,
    POSTES_EQUIPE,
    retirerJoueur,
    sauvegarderComposition,
    sauvegarderNumero,
} from "../../api/storage";
import PlayerCard from "../../componets/playerCard";

// ========================================
// CONFIGURATION DES POSTES
// ========================================
// Abréviations des postes de basket
const CODES_POSTES = {
    "Meneur": "PG",
    "Arrière": "SG",
    "Ailier": "SF",
    "Ailier fort": "PF",
    "Pivot": "C",
};
// Construire les postes à partir de storage.js
const POSTES = POSTES_EQUIPE.map(poste => ({
    id: poste,
    nom: poste,
    code: CODES_POSTES[poste],
}));
// Transformer les identifiants sauvegardés en objets joueurs
function versJoueurs(data) {
    return Object.fromEntries(
        POSTES.map(poste => [
            poste.id,
            data.equipe.find(
                joueur =>
                    String(joueur.id) ===
                    data.composition[poste.id]
            ) || null,
        ])
    );
}

// ========================================
// PAGE MON EQUIPE
// ========================================
export default function MonEquipe() {
    // Ensemble des joueurs de mon équipe
    const [equipe, setEquipe] = useState([]);
    // Joueurs présents sur le terrain
    const [titulaire, setTitulaire] = useState({});
    // Joueur actuellement sélectionné
    const [selection, setSelection] = useState(null);
    // Gestion du chargement et des erreurs
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(false);
    // Numéros de maillot et erreurs de saisie
    const [numeros, setNumeros] = useState({});
    const [erreursNumeros, setErreursNumeros] = useState({});
    // Références utilisées pendant les sauvegardes
    const numerosRef = useRef({});
    const numerosValidesRef = useRef({});
    const operationsNumeros = useRef({});
    const operationEquipe = useRef(false);
    const generation = useRef(0);

    // ========================================
    // CHARGEMENT DES DONNEES
    // ========================================
    // Actualiser l'équipe à chaque ouverture de la page
    useFocusEffect(
        useCallback(() => {
            let actif = true;
            generation.current += 1;
            setChargement(true);
            setErreur(false);
            async function charger() {
                try {
                    const data = await getDonnees();
                    if (!actif) return;
                    // Récupérer l'effectif et les titulaires
                    setEquipe(data.equipe);
                    setTitulaire(versJoueurs(data));
                    // Récupérer les numéros sauvegardés
                    numerosRef.current = {
                        ...data.numeros,
                    };
                    numerosValidesRef.current = {
                        ...data.numeros,
                    };
                    operationsNumeros.current = {};
                    setNumeros(data.numeros);
                    setErreursNumeros({});
                    setSelection(null);
                } catch (e) {
                    console.error(e);
                    if (actif) {
                        setErreur(true);
                    }
                } finally {
                    if (actif) {
                        setChargement(false);
                    }
                }
            }
            charger();
            // Annuler les anciennes mises à jour
            // lorsque l'utilisateur quitte la page
            return () => {
                actif = false;
                generation.current += 1;
            };
        }, [])
    );

    // ========================================
    // GESTION DE LA COMPOSITION
    // ========================================
    // Modifier et sauvegarder la composition
    async function appliquerComposition(nouvelleComposition) {
        if (operationEquipe.current) return;
        operationEquipe.current = true;
        const version = generation.current;
        try {
            // Transformer les objets joueurs en identifiants
            const composition = Object.fromEntries(
                POSTES.map(poste => [
                    poste.id,
                    nouvelleComposition[poste.id]
                        ? String(nouvelleComposition[poste.id].id)
                        : null,
                ])
            );
            const data = await sauvegarderComposition(composition);
            if (version === generation.current) {
                setTitulaire(versJoueurs(data));
                setSelection(null);
            }
        } catch (e) {
            console.error(e);
            Alert.alert(
                "Erreur",
                "Impossible de sauvegarder la composition."
            );
        } finally {
            operationEquipe.current = false;
        }
    }
    // Trouver le poste occupé par un joueur
    function trouverPoste(joueur) {
        return POSTES.find(
            poste =>
                String(titulaire[poste.id]?.id) ===
                String(joueur.id)
        );
    }
    // Sélectionner un joueur ou échanger deux joueurs
    function selectionnerJoueur(joueur) {
        if (operationEquipe.current) return;
        // Sélectionner le premier joueur
        if (!selection) {
            setSelection(joueur);
            return;
        }
        // Désélectionner le joueur si on reclique dessus
        if (String(selection.id) === String(joueur.id)) {
            setSelection(null);
            return;
        }
        const posteA = trouverPoste(selection);
        const posteB = trouverPoste(joueur);
        // Si les deux joueurs sont sur le banc
        if (!posteA && !posteB) {
            setSelection(joueur);
            return;
        }
        const prochaine = { ...titulaire };
        // Échanger les joueurs
        if (posteA) {
            prochaine[posteA.id] = joueur;
        }
        if (posteB) {
            prochaine[posteB.id] = selection;
        }
        appliquerComposition(prochaine);
    }
    // Placer un joueur sélectionné sur un poste
    function placerDansPoste(posteId) {
        if (operationEquipe.current || !selection) return;
        const posteActuel = trouverPoste(selection);
        const prochaine = { ...titulaire };
        // Libérer l'ancien poste ou échanger son occupant
        if (posteActuel && posteActuel.id !== posteId) {
            prochaine[posteActuel.id] =
                prochaine[posteId] || null;
        }
        // Placer le joueur sur son nouveau poste
        prochaine[posteId] = selection;
        appliquerComposition(prochaine);
    }
    // Envoyer un titulaire sur le banc
    function mettreSurLeBanc(joueur) {
        if (operationEquipe.current) return;
        const poste = trouverPoste(joueur);
        if (!poste) return;
        const prochaine = {
            ...titulaire,
            [poste.id]: null,
        };
        // Le joueur reste dans l'effectif
        appliquerComposition(prochaine);
    }
    // Retirer définitivement un joueur de l'équipe
    async function retirerDeLEquipe(joueur) {
        if (operationEquipe.current) return;
        operationEquipe.current = true;
        const version = generation.current;
        const id = String(joueur.id);
        try {
            const data = await retirerJoueur(id);
            if (version !== generation.current) return;
            // Actualiser l'effectif et les titulaires
            setEquipe(data.equipe);
            setTitulaire(versJoueurs(data));
            // Supprimer son numéro de maillot
            delete numerosRef.current[id];
            delete numerosValidesRef.current[id];
            delete operationsNumeros.current[id];
            setNumeros({
                ...numerosRef.current,
            });
            // Supprimer les anciennes erreurs
            setErreursNumeros(avant => {
                const copie = { ...avant };
                delete copie[id];
                return copie;
            });
            // Annuler la sélection du joueur retiré
            if (String(selection?.id) === id) {
                setSelection(null);
            }
        } catch (e) {
            console.error(e);
            Alert.alert(
                "Erreur",
                "Impossible de retirer ce joueur de ton équipe."
            );
        } finally {
            operationEquipe.current = false;
        }
    }

    // ========================================
    // GESTION DES NUMEROS DE MAILLOT
    // ========================================
    // Modifier le numéro pendant la saisie
    function modifierNumero(joueur, valeur) {
        const id = String(joueur.id);
        // Autoriser uniquement deux chiffres
        const numero = valeur
            .replace(/\D/g, "")
            .slice(0, 2);
        numerosRef.current = {
            ...numerosRef.current,
            [id]: numero,
        };
        setNumeros(numerosRef.current);
        // Effacer l'ancienne erreur
        setErreursNumeros(avant => ({
            ...avant,
            [id]: "",
        }));
        // Sauvegarder automatiquement après deux chiffres
        if (numero.length === 2) {
            validerNumero(joueur);
        }
    }
    // Vérifier et sauvegarder le numéro
    async function validerNumero(joueur) {
        const id = String(joueur.id);
        const numero = numerosRef.current[id] ?? "";
        const precedente = operationsNumeros.current[id];
        // Éviter les sauvegardes identiques
        if (precedente?.numero === numero) return;
        if (
            !precedente &&
            numerosValidesRef.current[id] === numero
        ) {
            return;
        }
        const operation = { numero };
        operationsNumeros.current[id] = operation;
        const version = generation.current;
        try {
            const data = await sauvegarderNumero(id, numero);
            if (
                version !== generation.current ||
                numerosRef.current[id] === undefined
            ) {
                return;
            }
            // Enregistrer le dernier numéro valide
            numerosValidesRef.current[id] =
                data.numeros[id] ?? "";
            // Supprimer le message d'erreur
            if (
                operationsNumeros.current[id] === operation &&
                numerosRef.current[id] === numero
            ) {
                setErreursNumeros(avant => ({
                    ...avant,
                    [id]: "",
                }));
            }
        } catch (e) {
            if (
                version !== generation.current ||
                operationsNumeros.current[id] !== operation
            ) {
                return;
            }
            // Restaurer le dernier numéro valide
            if (numerosRef.current[id] === numero) {
                numerosRef.current = {
                    ...numerosRef.current,
                    [id]: numerosValidesRef.current[id] ?? "",
                };
                setNumeros(numerosRef.current);
                setErreursNumeros(avant => ({
                    ...avant,
                    [id]: e.message || "Numéro non sauvegardé",
                }));
            }
        } finally {
            if (
                operationsNumeros.current[id] === operation
            ) {
                delete operationsNumeros.current[id];
            }
        }
    }

    // ========================================
    // PREPARATION DES JOUEURS
    // ========================================
    // Récupérer uniquement les joueurs sur le terrain
    const titulaires = Object
        .values(titulaire)
        .filter(Boolean);
    // Les autres joueurs sont les remplaçants
    const banc = equipe.filter(
        joueur =>
            !titulaires.some(
                p => String(p.id) === String(joueur.id)
            )
    );
    // Informations communes transmises à PlayerCard
    function propsCarte(joueur) {
        const id = String(joueur.id);
        return {
            player: joueur,
            estSelectionne:
                String(selection?.id) === id,
            numero:
                numeros[id] ?? "",
            erreurNumero:
                erreursNumeros[id] ?? "",
            onSelect:
                () => selectionnerJoueur(joueur),
            onChangeNumero:
                valeur => modifierNumero(joueur, valeur),
            onValiderNumero:
                () => validerNumero(joueur),
        };
    }

    // ========================================
    // CHARGEMENT ET ERREURS
    // ========================================
    if (chargement || erreur) {
        return (
            <View style={[styles.page, styles.center]}>
                {chargement && (
                    <ActivityIndicator
                        size="large"
                        color="#C2410C"
                    />
                )}
                <Text style={styles.secondaryText}>
                    {chargement
                        ? "Chargement de ton équipe..."
                        : "Impossible de charger ton équipe."}
                </Text>
            </View>
        );
    }


    return (
        <ScrollView
            style={styles.page}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >

            <View style={styles.header}>
                <View>
                    <Text style={styles.eyebrow}>
                        HOOP · MY TEAM
                    </Text>
                    <Text style={styles.title}>
                        Mon équipe
                    </Text>
                    <Text style={styles.subtitle}>
                        {equipe.length} joueur(s) dans ton effectif
                    </Text>
                </View>
                <View style={styles.counter}>
                    <Text style={styles.counterNumber}>
                        {titulaires.length}/5
                    </Text>
                    <Text style={styles.counterLabel}>
                        TITULAIRES
                    </Text>
                </View>
            </View>

            {equipe.length === 0 ? (
                <View style={[
                    styles.emptyBox,
                    styles.emptyState,
                ]}>
                    <Text style={styles.emptyTitle}>
                        Ton équipe est vide
                    </Text>
                    <Text style={styles.secondaryText}>
                        Ajoute des joueurs depuis l'accueil
                        pour composer ton cinq.
                    </Text>
                </View>
            ) : (
                <>

                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            CINQ MAJEUR
                        </Text>
                        <Text style={styles.sectionMeta}>
                            Composition
                        </Text>
                    </View>
                    <Text style={styles.helperText}>
                        Appuie sur un joueur, puis sur un
                        autre pour échanger leurs places.
                    </Text>

                    <View style={styles.court}>

                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.courtBoundary,
                        ]} />
                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.centerLine,
                        ]} />
                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.centerCircle,
                        ]} />
                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.key,
                        ]} />
                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.freeThrowCircle,
                        ]} />
                        <View pointerEvents="none" style={[
                            styles.courtDecoration,
                            styles.threePointArc,
                        ]} />


                        <View style={styles.positionsGrid}>
                            {POSTES.map(poste => {
                                const joueur =
                                    titulaire[poste.id];
                                return (
                                    <View
                                        key={poste.id}
                                        style={[
                                            styles.positionSlot,
                                            poste.id === "Pivot" &&
                                            styles.centerPosition,
                                        ]}
                                    >

                                        <View style={styles.positionHeader}>
                                            <Text style={styles.positionCode}>
                                                {poste.code}
                                            </Text>
                                            <Text style={styles.positionName}>
                                                {poste.nom}
                                            </Text>
                                        </View>


                                        {joueur ? (
                                            <PlayerCard
                                                {...propsCarte(joueur)}
                                                variant="terrain"
                                                poste={poste}
                                                onMettreSurBanc={() =>
                                                    mettreSurLeBanc(joueur)
                                                }
                                            />
                                        ) :
                                            <Pressable
                                                style={[
                                                    styles.emptySlot,
                                                    selection &&
                                                    styles.emptySlotActive,
                                                ]}
                                                onPress={() =>
                                                    placerDansPoste(poste.id)
                                                }
                                            >
                                                <Ionicons
                                                    name="add-circle-outline"
                                                    size={28}
                                                    color={
                                                        selection
                                                            ? "#FFFFFF"
                                                            : "#D6C7B8"
                                                    }
                                                />
                                                <Text style={styles.emptySlotText}>
                                                    {selection
                                                        ? "Placer ici"
                                                        : "Poste libre"}
                                                </Text>
                                            </Pressable>
                                        }
                                    </View>
                                );
                            })}
                        </View>
                    </View>


                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            LE BANC
                        </Text>
                        <Text style={styles.sectionMeta}>
                            {banc.length} remplaçant(s)
                        </Text>
                    </View>
                    <Text style={styles.helperText}>
                        Sélectionne un remplaçant puis
                        un titulaire pour les intervertir.
                    </Text>

                    {banc.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.benchList}
                            keyboardShouldPersistTaps="handled"
                        >
                            {banc.map(joueur => (
                                <PlayerCard
                                    key={String(joueur.id)}
                                    {...propsCarte(joueur)}
                                    variant="banc"
                                    onRetirer={() =>
                                        retirerDeLEquipe(joueur)
                                    }
                                />
                            ))}
                        </ScrollView>
                    ) : (
                        <View style={[
                            styles.emptyBox,
                            styles.emptyBench,
                        ]}>
                            <Ionicons
                                name="people-outline"
                                size={30}
                                color="#A8A29E"
                            />
                            <Text style={styles.secondaryText}>
                                Aucun remplaçant pour le moment.
                            </Text>
                        </View>
                    )}

                    <Text style={styles.footerNote}>
                        Envoyer un titulaire sur le banc
                        ne le retire pas de ton effectif.
                    </Text>
                </>
            )}
        </ScrollView>
    );
}

// ========================================
// STYLES DE LA PAGE
// ========================================
const styles = StyleSheet.create({
    // ========================================
    // STYLES GENERAUX
    // ========================================
    // Arrière-plan commun
    page: {
        flex: 1,
        backgroundColor: "#F7F4EF",
    },
    // Espacement général de la page
    content: {
        padding: 18,
        paddingBottom: 38,
    },
    // Centrer le chargement et les erreurs
    center: {
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    // Texte secondaire
    secondaryText: {
        color: "#78716C",
        fontSize: 12,
        textAlign: "center",
    },

    // ========================================
    // EN-TETE DE LA PAGE
    // ========================================
    // Conteneur du titre et du compteur
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 24,
    },
    // Petit titre HOOP MY TEAM
    eyebrow: {
        color: "#C2410C",
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 2,
    },
    // Titre principal
    title: {
        color: "#172033",
        fontSize: 30,
        fontWeight: "900",
        marginTop: 4,
    },
    // Nombre de joueurs dans l'effectif
    subtitle: {
        color: "#78716C",
        fontSize: 12,
        marginTop: 4,
    },
    // Rectangle du compteur
    counter: {
        backgroundColor: "#172033",
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 9,
        alignItems: "center",
    },
    // Chiffre du compteur
    counterNumber: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "900",
    },
    // Texte TITULAIRES
    counterLabel: {
        color: "#FDBA74",
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1,
    },

    // ========================================
    // TITRES DES SECTIONS
    // ========================================
    // Conteneur des titres
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 7,
    },
    // Titres CINQ MAJEUR et LE BANC
    sectionTitle: {
        color: "#172033",
        fontSize: 17,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    // Informations à droite des titres
    sectionMeta: {
        color: "#A8A29E",
        fontSize: 11,
        fontWeight: "700",
    },
    // Texte d'explication
    helperText: {
        color: "#78716C",
        fontSize: 11,
        lineHeight: 16,
        marginBottom: 13,
    },

    // ========================================
    // TERRAIN DE BASKET
    // ========================================
    // Rectangle principal du terrain
    court: {
        backgroundColor: "#B8794D",
        borderRadius: 18,
        padding: 13,
        overflow: "hidden",
        marginBottom: 26,
        minHeight: 600,
        justifyContent: "center",
    },
    // Positionnement commun des lignes du terrain
    courtDecoration: {
        position: "absolute",
    },
    // Bordure extérieure
    courtBoundary: {
        top: 9,
        left: 9,
        right: 9,
        bottom: 9,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.65)",
        borderRadius: 12,
    },
    // Ligne centrale
    centerLine: {
        top: "50%",
        left: 10,
        right: 10,
        height: 1.5,
        backgroundColor: "rgba(255,244,225,0.45)",
    },
    // Cercle central
    centerCircle: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.4)",
        top: "41%",
        alignSelf: "center",
    },
    // Raquette
    key: {
        bottom: 10,
        width: 180,
        height: 120,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.45)",
        borderBottomWidth: 0,
        alignSelf: "center",
    },
    // Cercle des lancers francs
    freeThrowCircle: {
        bottom: 78,
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.4)",
        alignSelf: "center",
    },
    // Ligne à trois points
    threePointArc: {
        bottom: 9,
        width: 310,
        height: 170,
        borderTopLeftRadius: 160,
        borderTopRightRadius: 160,
        borderWidth: 1.5,
        borderBottomWidth: 0,
        borderColor: "rgba(255,244,225,0.4)",
        alignSelf: "center",
    },

    // ========================================
    // POSITIONNEMENT DES TITULAIRES
    // ========================================
    // Organisation des cinq postes
    positionsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-around",
        alignItems: "flex-start",
        rowGap: 22,
        paddingVertical: 8,
    },
    // Emplacement d'un joueur
    positionSlot: {
        width: "47%",
        alignItems: "center",
        minHeight: 180,
    },
    // Emplacement du pivot au centre
    centerPosition: {
        width: "100%",
    },
    // Conteneur des informations du poste
    positionHeader: {
        alignItems: "center",
        marginBottom: 7,
    },
    // Abréviation du poste
    positionCode: {
        color: "#FFFFFF",
        backgroundColor: "#172033",
        overflow: "hidden",
        borderRadius: 20,
        paddingHorizontal: 13,
        paddingVertical: 4,
        fontSize: 12,
        fontWeight: "900",
    },
    // Nom complet du poste
    positionName: {
        color: "#FFF7ED",
        fontSize: 10,
        fontWeight: "800",
        marginTop: 4,
    },

    // ========================================
    // POSTES LIBRES
    // ========================================
    // Rectangle d'un poste vide
    emptySlot: {
        width: "100%",
        maxWidth: 150,
        height: 150,
        borderRadius: 13,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "rgba(255,255,255,0.65)",
        backgroundColor: "rgba(65,42,27,0.22)",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
    },
    // Poste libre lorsqu'un joueur est sélectionné
    emptySlotActive: {
        backgroundColor: "rgba(15,118,110,0.75)",
        borderColor: "#FFFFFF",
    },
    // Texte du poste libre
    emptySlotText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "800",
    },

    // ========================================
    // BANC DES REMPLACANTS
    // ========================================
    // Organisation horizontale des remplaçants
    benchList: {
        flexDirection: "row",
        alignItems: "stretch",
        gap: 12,
        paddingVertical: 5,
        paddingLeft: 2,
        paddingRight: 18,
    },

    // ========================================
    // EQUIPE OU BANC VIDE
    // ========================================
    // Style commun des rectangles vides
    emptyBox: {
        backgroundColor: "#EEE9E2",
        alignItems: "center",
    },
    // Rectangle lorsque le banc est vide
    emptyBench: {
        padding: 22,
        borderRadius: 12,
        gap: 8,
    },
    // Rectangle lorsque l'équipe est vide
    emptyState: {
        borderRadius: 16,
        padding: 25,
        marginTop: 25,
        gap: 10,
    },
    // Titre lorsque l'équipe est vide
    emptyTitle: {
        color: "#172033",
        fontSize: 18,
        fontWeight: "900",
    },

    // ========================================
    // BAS DE LA PAGE
    // ========================================
    // Texte d'information sous le banc
    footerNote: {
        color: "#A8A29E",
        fontSize: 10,
        textAlign: "center",
        marginTop: 20,
        lineHeight: 15,
    },
});