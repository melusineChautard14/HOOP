
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { getDonnees, toggleEquipe } from "../../api/storage";

const POSTES = [
    { id: "Meneur", code: "PG", nom: "Meneur" },
    { id: "Arrière", code: "SG", nom: "Arrière" },
    { id: "Ailier", code: "SF", nom: "Ailier" },
    { id: "Ailier fort", code: "PF", nom: "Ailier fort" },
    { id: "Pivot", code: "C", nom: "Pivot" },
];

const COULEURS = {
    Meneur: "#C2410C",
    "Arrière": "#B45309",
    Ailier: "#0F766E",
    "Ailier fort": "#6D28D9",
    Pivot: "#2563EB",
};

function compositionVersIds(composition) {
    return Object.fromEntries(
        POSTES.map((poste) => [
            poste.id,
            composition?.[poste.id]?.id ??
                composition?.[poste.id] ??
                null,
        ])
    );
}

function normaliserNumero(numero) {
    const valeur = String(numero ?? "").trim();
    return valeur === "" ? "" : String(Number(valeur));
}

export default function MonEquipe() {
    const [equipe, setEquipe] = useState([]);
    const [titulaire, setTitulaire] = useState({});
    const [selection, setSelection] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(false);
    const [numeros, setNumeros] = useState({});
    const [erreursNumeros, setErreursNumeros] = useState({});

    const numerosRef = useRef({});
    const numerosValidesRef = useRef({});

    useFocusEffect(
        useCallback(() => {
            let actif = true;

            async function charger() {
                setChargement(true);
                setErreur(false);

                try {
                    const data = await getDonnees();
                    const joueurs = data.equipe || [];
                    const idsSauvegardes = compositionVersIds(
                        data.composition
                    );

                    const composition = {};
                    const dejaPlaces = new Set();

                    POSTES.forEach((poste) => {
                        const joueurSauvegarde = joueurs.find(
                            (joueur) =>
                                String(joueur.id) ===
                                String(idsSauvegardes[poste.id])
                        );

                        const joueurNaturel = joueurs.find(
                            (joueur) =>
                                joueur.type === poste.id &&
                                !dejaPlaces.has(String(joueur.id))
                        );

                        const joueur =
                            joueurSauvegarde || joueurNaturel;

                        if (
                            joueur &&
                            !dejaPlaces.has(String(joueur.id))
                        ) {
                            composition[poste.id] = joueur;
                            dejaPlaces.add(String(joueur.id));
                        }
                    });

                    if (actif) {
                        setEquipe(joueurs);

                        const numerosInitiaux = {};
                        const numerosDejaPris = new Set();

                        joueurs.forEach((joueur) => {
                            const id = String(joueur.id);

                            const valeur =
                                joueur.jerseyNumber == null
                                    ? ""
                                    : String(joueur.jerseyNumber)
                                          .replace(/\D/g, "")
                                          .slice(0, 2);

                            const numero = normaliserNumero(valeur);

                            if (
                                numero !== "" &&
                                numerosDejaPris.has(numero)
                            ) {
                                numerosInitiaux[id] = "";
                            } else {
                                numerosInitiaux[id] = valeur;

                                if (numero !== "") {
                                    numerosDejaPris.add(numero);
                                }
                            }
                        });

                        numerosRef.current = { ...numerosInitiaux };
                        numerosValidesRef.current = {
                            ...numerosInitiaux,
                        };

                        setNumeros(numerosInitiaux);
                        setErreursNumeros({});
                        setTitulaire(composition);
                        setSelection(null);
                    }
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

            return () => {
                actif = false;
            };
        }, [])
    );

    function appliquerComposition(nouvelleComposition) {
        setTitulaire(nouvelleComposition);
        setSelection(null);
    }

    function selectionnerJoueur(joueur) {
        if (!selection) {
            setSelection(joueur);
            return;
        }

        if (String(selection.id) === String(joueur.id)) {
            setSelection(null);
            return;
        }

        const posteA = POSTES.find(
            (poste) =>
                String(titulaire[poste.id]?.id) ===
                String(selection.id)
        );

        const posteB = POSTES.find(
            (poste) =>
                String(titulaire[poste.id]?.id) ===
                String(joueur.id)
        );

        const prochaine = { ...titulaire };

        if (posteA && posteB) {
            prochaine[posteA.id] = joueur;
            prochaine[posteB.id] = selection;
        } else if (posteA && !posteB) {
            prochaine[posteA.id] = joueur;
        } else if (!posteA && posteB) {
            prochaine[posteB.id] = selection;
        }

        appliquerComposition(prochaine);
    }

    function placerDansPoste(posteId) {
        if (!selection) return;

        const posteActuel = POSTES.find(
            (poste) =>
                String(titulaire[poste.id]?.id) ===
                String(selection.id)
        );

        const prochaine = { ...titulaire };
        const occupant = prochaine[posteId] || null;

        if (posteActuel && posteActuel.id !== posteId) {
            prochaine[posteActuel.id] = occupant;
        }

        prochaine[posteId] = selection;

        appliquerComposition(prochaine);
    }

    function mettreSurLeBanc(joueur) {
        const prochaine = { ...titulaire };

        POSTES.forEach((poste) => {
            if (
                String(prochaine[poste.id]?.id) ===
                String(joueur.id)
            ) {
                delete prochaine[poste.id];
            }
        });

        appliquerComposition(prochaine);
    }

    // Suppression immédiate du joueur de l'effectif.
    async function retirerDeLEquipe(joueur) {
        try {
            const data = await toggleEquipe(joueur);

            const nouvelleEquipe = Array.isArray(data?.equipe)
                ? data.equipe
                : equipe.filter(
                      (p) => String(p.id) !== String(joueur.id)
                  );

            setEquipe(nouvelleEquipe);

            const prochaine = { ...titulaire };

            POSTES.forEach((poste) => {
                if (
                    String(prochaine[poste.id]?.id) ===
                    String(joueur.id)
                ) {
                    delete prochaine[poste.id];
                }
            });

            setTitulaire(prochaine);

            const id = String(joueur.id);

            const nouveauxNumeros = { ...numerosRef.current };
            delete nouveauxNumeros[id];
            numerosRef.current = nouveauxNumeros;
            setNumeros(nouveauxNumeros);

            const nouveauxValides = {
                ...numerosValidesRef.current,
            };
            delete nouveauxValides[id];
            numerosValidesRef.current = nouveauxValides;

            setErreursNumeros((precedentes) => {
                const copie = { ...precedentes };
                delete copie[id];
                return copie;
            });

            if (String(selection?.id) === id) {
                setSelection(null);
            }
        } catch (e) {
            console.error(e);
            Alert.alert(
                "Erreur",
                "Impossible de retirer ce joueur de ton équipe."
            );
        }
    }

    function trouverDoublon(idJoueur, numero, valeurs) {
        const numeroRecherche = normaliserNumero(numero);

        if (numeroRecherche === "") return null;

        return equipe.find((autre) => {
            if (String(autre.id) === String(idJoueur)) {
                return false;
            }

            const numeroAutre =
                valeurs[String(autre.id)] ?? "";

            return (
                numeroAutre !== "" &&
                normaliserNumero(numeroAutre) === numeroRecherche
            );
        });
    }

    function modifierNumero(joueur, valeur) {
        const id = String(joueur.id);

        const valeurNettoyee = valeur
            .replace(/\D/g, "")
            .slice(0, 2);

        const nouveauxNumeros = {
            ...numerosRef.current,
            [id]: valeurNettoyee,
        };

        numerosRef.current = nouveauxNumeros;
        setNumeros(nouveauxNumeros);

        if (valeurNettoyee.length === 2) {
            const doublon = trouverDoublon(
                id,
                valeurNettoyee,
                nouveauxNumeros
            );

            if (doublon) {
                const ancienNumero =
                    numerosValidesRef.current[id] || "";

                const correction = {
                    ...numerosRef.current,
                    [id]: ancienNumero,
                };

                numerosRef.current = correction;
                setNumeros(correction);

                setErreursNumeros((precedentes) => ({
                    ...precedentes,
                    [id]: `Déjà attribué à ${doublon.name}`,
                }));

                return;
            }

            numerosValidesRef.current = {
                ...numerosValidesRef.current,
                [id]: valeurNettoyee,
            };
        }

        setErreursNumeros((precedentes) => ({
            ...precedentes,
            [id]: "",
        }));
    }

    function validerNumero(joueur) {
        const id = String(joueur.id);
        const numero = numerosRef.current[id] ?? "";

        if (numero === "") {
            numerosValidesRef.current = {
                ...numerosValidesRef.current,
                [id]: "",
            };

            setErreursNumeros((precedentes) => ({
                ...precedentes,
                [id]: "",
            }));

            return;
        }

        const doublon = trouverDoublon(
            id,
            numero,
            numerosRef.current
        );

        if (doublon) {
            const ancienNumero =
                numerosValidesRef.current[id] || "";

            const correction = {
                ...numerosRef.current,
                [id]: ancienNumero,
            };

            numerosRef.current = correction;
            setNumeros(correction);

            setErreursNumeros((precedentes) => ({
                ...precedentes,
                [id]: `Déjà attribué à ${doublon.name}`,
            }));

            return;
        }

        numerosValidesRef.current = {
            ...numerosValidesRef.current,
            [id]: numero,
        };

        setErreursNumeros((precedentes) => ({
            ...precedentes,
            [id]: "",
        }));
    }

    const titulaires = Object.values(titulaire).filter(Boolean);

    const banc = equipe.filter(
        (joueur) =>
            !titulaires.some(
                (p) => String(p.id) === String(joueur.id)
            )
    );

    function renderCarteComposition({
        joueur,
        poste,
        estSelectionne = false,
    }) {
        const couleur =
            COULEURS[joueur?.type] || "#78716C";

        const id = String(joueur.id);

        return (
            <View
                style={[
                    styles.playerCard,
                    estSelectionne && styles.selectedCard,
                ]}
            >
                <Pressable
                    onPress={() => selectionnerJoueur(joueur)}
                    style={styles.playerMain}
                >
                    <View
                        style={[
                            styles.playerImageWrap,
                            { backgroundColor: `${couleur}22` },
                        ]}
                    >
                        {joueur.image ? (
                            <Image
                                source={{ uri: joueur.image }}
                                style={styles.playerImage}
                                resizeMode="contain"
                            />
                        ) : (
                            <Ionicons
                                name="person"
                                size={34}
                                color={couleur}
                            />
                        )}
                    </View>

                    <Text
                        style={styles.playerName}
                        numberOfLines={2}
                    >
                        {joueur.name}
                    </Text>

                    <Text
                        style={[
                            styles.playerPosition,
                            { color: couleur },
                        ]}
                        numberOfLines={1}
                    >
                        {joueur.type || "Poste inconnu"}
                    </Text>

                    {poste && joueur.type !== poste.id && (
                        <Text style={styles.positionWarning}>
                            ⚠ Hors poste naturel
                        </Text>
                    )}

                    {estSelectionne && (
                        <Text style={styles.selectedLabel}>
                            SÉLECTIONNÉ
                        </Text>
                    )}
                </Pressable>

                <View style={styles.numberEditor}>
                    <Text style={styles.numberLabel}>N°</Text>

                    <TextInput
                        value={numeros[id] ?? ""}
                        onChangeText={(valeur) =>
                            modifierNumero(joueur, valeur)
                        }
                        onBlur={() => validerNumero(joueur)}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="—"
                        placeholderTextColor="#A8A29E"
                        style={[
                            styles.numberInput,
                            erreursNumeros[id] && styles.numberInputError,
                        ]}
                        selectTextOnFocus
                    />
                </View>

                {erreursNumeros[id] ? (
                    <Text style={styles.numberError}>
                        {erreursNumeros[id]}
                    </Text>
                ) : null}

                <Pressable
                    style={styles.benchButton}
                    onPress={() => mettreSurLeBanc(joueur)}
                >
                    <Ionicons
                        name="arrow-down"
                        size={14}
                        color="#FFFFFF"
                    />
                    <Text style={styles.benchButtonText}>
                        Mettre sur le banc
                    </Text>
                </Pressable>
            </View>
        );
    }

    function renderCarteBanc(joueur) {
        const couleur =
            COULEURS[joueur?.type] || "#78716C";

        const id = String(joueur.id);

        return (
            <View
                key={id}
                style={[
                    styles.benchCard,
                    String(selection?.id) === id &&
                        styles.selectedBenchCard,
                ]}
            >
                <Pressable
                    onPress={() => selectionnerJoueur(joueur)}
                    style={styles.benchCardMain}
                >
                    <View
                        style={[
                            styles.benchImageWrap,
                            { backgroundColor: `${couleur}22` },
                        ]}
                    >
                        {joueur.image ? (
                            <Image
                                source={{ uri: joueur.image }}
                                style={styles.benchImage}
                                resizeMode="contain"
                            />
                        ) : (
                            <Ionicons
                                name="person"
                                size={36}
                                color={couleur}
                            />
                        )}
                    </View>

                    <Text
                        style={styles.benchPlayerName}
                        numberOfLines={2}
                    >
                        {joueur.name}
                    </Text>

                    <Text
                        style={[
                            styles.benchPlayerPosition,
                            { color: couleur },
                        ]}
                        numberOfLines={1}
                    >
                        {joueur.type || "Poste inconnu"}
                    </Text>

                    {String(selection?.id) === id && (
                        <Text style={styles.benchSelectedLabel}>
                            SÉLECTIONNÉ
                        </Text>
                    )}
                </Pressable>

                <View style={styles.benchNumberRow}>
                    <Text style={styles.numberLabel}>N°</Text>

                    <TextInput
                        value={numeros[id] ?? ""}
                        onChangeText={(valeur) =>
                            modifierNumero(joueur, valeur)
                        }
                        onBlur={() => validerNumero(joueur)}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="—"
                        placeholderTextColor="#A8A29E"
                        style={[
                            styles.benchNumberInput,
                            erreursNumeros[id] &&
                                styles.numberInputError,
                        ]}
                        selectTextOnFocus
                    />
                </View>

                {erreursNumeros[id] ? (
                    <Text style={styles.numberError}>
                        {erreursNumeros[id]}
                    </Text>
                ) : null}

                <Pressable
                    style={styles.removeTeamButton}
                    onPress={() => retirerDeLEquipe(joueur)}
                >
                    <Ionicons
                        name="trash-outline"
                        size={13}
                        color="#FFFFFF"
                    />
                    <Text style={styles.removeTeamButtonText}>
                        Retirer
                    </Text>
                </Pressable>
            </View>
        );
    }

    if (chargement) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color="#C2410C"
                />
                <Text style={styles.secondaryText}>
                    Chargement de ton équipe...
                </Text>
            </View>
        );
    }

    if (erreur) {
        return (
            <View style={styles.center}>
                <Text style={styles.secondaryText}>
                    Impossible de charger ton équipe.
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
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
                <View style={styles.emptyState}>
                    <Ionicons
                        name="basketball-outline"
                        size={48}
                        color="#C2410C"
                    />

                    <Text style={styles.emptyTitle}>
                        Ton équipe est vide
                    </Text>

                    <Text style={styles.secondaryText}>
                        Ajoute des joueurs depuis l'accueil pour composer ton cinq.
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
                        Appuie sur un joueur, puis sur un autre pour échanger leurs places.
                    </Text>

                    <View style={styles.court}>
                        <View style={styles.courtBoundary} />
                        <View style={styles.centerLine} />
                        <View style={styles.centerCircle} />
                        <View style={styles.key} />
                        <View style={styles.freeThrowCircle} />
                        <View style={styles.threePointArc} />

                        <View style={styles.positionsGrid}>
                            {POSTES.slice(0, 4).map((poste) => {
                                const joueur = titulaire[poste.id];

                                return (
                                    <View
                                        key={poste.id}
                                        style={styles.positionSlot}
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
                                            renderCarteComposition({
                                                joueur,
                                                poste,
                                                estSelectionne:
                                                    String(selection?.id) ===
                                                    String(joueur.id),
                                            })
                                        ) : (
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
                                        )}
                                    </View>
                                );
                            })}

                            <View
                                style={[
                                    styles.positionSlot,
                                    styles.centerPosition,
                                ]}
                            >
                                <View style={styles.positionHeader}>
                                    <Text style={styles.positionCode}>
                                        C
                                    </Text>

                                    <Text style={styles.positionName}>
                                        Pivot
                                    </Text>
                                </View>

                                {titulaire.Pivot ? (
                                    renderCarteComposition({
                                        joueur: titulaire.Pivot,
                                        poste: POSTES[4],
                                        estSelectionne:
                                            String(selection?.id) ===
                                            String(titulaire.Pivot.id),
                                    })
                                ) : (
                                    <Pressable
                                        style={[
                                            styles.emptySlot,
                                            selection &&
                                                styles.emptySlotActive,
                                        ]}
                                        onPress={() =>
                                            placerDansPoste("Pivot")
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
                                )}
                            </View>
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
                        Sélectionne un remplaçant puis un titulaire pour les intervertir.
                    </Text>

                    {banc.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.benchList}
                        >
                            {banc.map((joueur) =>
                                renderCarteBanc(joueur)
                            )}
                        </ScrollView>
                    ) : (
                        <View style={styles.emptyBench}>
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
                        Envoyer un titulaire sur le banc ne le retire pas de ton effectif.
                    </Text>
                </>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F4EF",
    },
    content: {
        padding: 18,
        paddingBottom: 38,
    },
    center: {
        flex: 1,
        backgroundColor: "#F7F4EF",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 24,
    },
    eyebrow: {
        color: "#C2410C",
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 2,
    },
    title: {
        color: "#172033",
        fontSize: 30,
        fontWeight: "900",
        marginTop: 4,
    },
    subtitle: {
        color: "#78716C",
        fontSize: 12,
        marginTop: 4,
    },
    counter: {
        backgroundColor: "#172033",
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 9,
        alignItems: "center",
    },
    counterNumber: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "900",
    },
    counterLabel: {
        color: "#FDBA74",
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 1,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 7,
    },
    sectionTitle: {
        color: "#172033",
        fontSize: 17,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    sectionMeta: {
        color: "#A8A29E",
        fontSize: 11,
        fontWeight: "700",
    },
    helperText: {
        color: "#78716C",
        fontSize: 11,
        lineHeight: 16,
        marginBottom: 13,
    },
    court: {
        backgroundColor: "#B8794D",
        borderRadius: 18,
        padding: 13,
        overflow: "hidden",
        marginBottom: 26,
        minHeight: 600,
        justifyContent: "center",
    },
    courtBoundary: {
        position: "absolute",
        top: 9,
        left: 9,
        right: 9,
        bottom: 9,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.65)",
        borderRadius: 12,
    },
    centerLine: {
        position: "absolute",
        top: "50%",
        left: 10,
        right: 10,
        height: 1.5,
        backgroundColor: "rgba(255,244,225,0.45)",
    },
    centerCircle: {
        position: "absolute",
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.4)",
        top: "41%",
        alignSelf: "center",
    },
    key: {
        position: "absolute",
        bottom: 10,
        width: 180,
        height: 120,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.45)",
        borderBottomWidth: 0,
        alignSelf: "center",
    },
    freeThrowCircle: {
        position: "absolute",
        bottom: 78,
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 1.5,
        borderColor: "rgba(255,244,225,0.4)",
        alignSelf: "center",
    },
    threePointArc: {
        position: "absolute",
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
    positionsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-around",
        alignItems: "flex-start",
        rowGap: 22,
        paddingVertical: 8,
    },
    positionSlot: {
        width: "47%",
        alignItems: "center",
        minHeight: 180,
    },
    centerPosition: {
        width: "100%",
        marginTop: 0,
    },
    positionHeader: {
        alignItems: "center",
        marginBottom: 7,
    },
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
    positionName: {
        color: "#FFF7ED",
        fontSize: 10,
        fontWeight: "800",
        marginTop: 4,
    },
    playerCard: {
        width: "100%",
        maxWidth: 150,
        minHeight: 178,
        backgroundColor: "#FFFCF8",
        borderRadius: 13,
        borderWidth: 2,
        borderColor: "#E7D8C8",
        padding: 8,
        alignItems: "center",
        justifyContent: "flex-start",
        elevation: 3,
    },
    playerMain: {
        width: "100%",
        alignItems: "center",
    },
    selectedCard: {
        borderColor: "#FDE047",
        borderWidth: 3,
        backgroundColor: "#FFF7CC",
        transform: [{ scale: 1.03 }],
    },
    playerImageWrap: {
        width: 62,
        height: 62,
        borderRadius: 31,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        marginBottom: 6,
    },
    playerImage: {
        width: 60,
        height: 60,
    },
    playerName: {
        color: "#172033",
        fontSize: 12,
        fontWeight: "900",
        textAlign: "center",
        minHeight: 30,
    },
    playerPosition: {
        fontSize: 10,
        fontWeight: "800",
        marginTop: 2,
    },
    numberEditor: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        gap: 6,
        marginTop: 7,
        width: "auto",
    },
    numberLabel: {
        color: "#78716C",
        fontSize: 10,
        fontWeight: "900",
    },
    numberInput: {
        width: 48,
        height: 28,
        borderWidth: 1,
        borderColor: "#D6C7B8",
        borderRadius: 7,
        backgroundColor: "#FFFFFF",
        color: "#172033",
        textAlign: "center",
        paddingVertical: 0,
        paddingHorizontal: 4,
        fontSize: 12,
        fontWeight: "800",
    },
    numberInputError: {
        borderColor: "#DC2626",
        borderWidth: 1.5,
    },
    numberError: {
        color: "#DC2626",
        fontSize: 9,
        fontWeight: "800",
        textAlign: "center",
        marginTop: 4,
    },
    positionWarning: {
        color: "#B45309",
        fontSize: 8,
        fontWeight: "900",
        textAlign: "center",
        marginTop: 3,
    },
    selectedLabel: {
        color: "#92400E",
        fontSize: 8,
        fontWeight: "900",
        marginTop: 3,
    },
    benchButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        backgroundColor: "#172033",
        borderRadius: 20,
        paddingHorizontal: 11,
        paddingVertical: 6,
        marginTop: 8,
    },
    benchButtonText: {
        color: "#FFFFFF",
        fontSize: 9,
        fontWeight: "800",
    },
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
    emptySlotActive: {
        backgroundColor: "rgba(15,118,110,0.75)",
        borderColor: "#FFFFFF",
    },
    emptySlotText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "800",
    },
    benchList: {
        flexDirection: "row",
        alignItems: "stretch",
        gap: 12,
        paddingVertical: 5,
        paddingHorizontal: 2,
        paddingRight: 18,
    },
    benchCard: {
        width: 145,
        minHeight: 205,
        backgroundColor: "#FFFCF8",
        borderRadius: 13,
        borderWidth: 2,
        borderColor: "#E7D8C8",
        padding: 9,
        alignItems: "center",
        justifyContent: "space-between",
        elevation: 3,
    },
    selectedBenchCard: {
        borderColor: "#FDE047",
        borderWidth: 3,
        backgroundColor: "#FFF7CC",
    },
    benchCardMain: {
        width: "100%",
        alignItems: "center",
    },
    benchImageWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        marginBottom: 8,
    },
    benchImage: {
        width: 70,
        height: 70,
    },
    benchPlayerName: {
        color: "#172033",
        fontSize: 12,
        fontWeight: "900",
        textAlign: "center",
        minHeight: 32,
    },
    benchPlayerPosition: {
        fontSize: 10,
        fontWeight: "800",
        marginTop: 4,
    },
    benchSelectedLabel: {
        color: "#92400E",
        fontSize: 8,
        fontWeight: "900",
        marginTop: 5,
    },
    benchNumberRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginTop: 8,
        marginBottom: 8,
    },
    benchNumberInput: {
        width: 48,
        height: 27,
        borderWidth: 1,
        borderColor: "#D6C7B8",
        borderRadius: 7,
        backgroundColor: "#FFFFFF",
        color: "#172033",
        textAlign: "center",
        paddingVertical: 0,
        paddingHorizontal: 4,
        fontSize: 12,
        fontWeight: "800",
    },
    removeTeamButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        width: "100%",
        backgroundColor: "#172033",
        borderRadius: 20,
        paddingVertical: 7,
        paddingHorizontal: 8,
        marginTop: 4,
    },
    removeTeamButtonText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "800",
    },
    emptyBench: {
        padding: 22,
        borderRadius: 12,
        backgroundColor: "#EEE9E2",
        alignItems: "center",
        gap: 8,
    },
    footerNote: {
        color: "#A8A29E",
        fontSize: 10,
        textAlign: "center",
        marginTop: 20,
        lineHeight: 15,
    },
    emptyState: {
        alignItems: "center",
        backgroundColor: "#EEE9E2",
        borderRadius: 16,
        padding: 25,
        marginTop: 25,
        gap: 10,
    },
    emptyTitle: {
        color: "#172033",
        fontSize: 18,
        fontWeight: "900",
    },
    secondaryText: {
        color: "#78716C",
        fontSize: 12,
        textAlign: "center",
    },
});
