import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

// Couleurs en fonction du poste
// Couleurs communes aux cartes de l'accueil
const COULEURS_COMMUNES = {
    background: "rgba(194, 64, 12, 0.2)",
    border: "rgba(194, 64, 12, 0.5)",
    circle: "rgba(194, 64, 12, 0.54)",
};
// Couleurs des postes dans Mon équipe
const COULEURS = {
    "Meneur": "#C2410C",
    "Arrière": "#B45309",
    "Ailier": "#0F766E",
    "Ailier fort": "#6D28D9",
    "Pivot": "#2563EB",
};
// Couleur du badge selon le poste
const TYPE_COLORS = {
    "Ailier": "rgb(120, 63, 39)",
    "Meneur": "rgb(194, 65, 12)",
    "Pivot": "rgb(89, 107, 69)",
    "Ailier fort": "rgb(24, 24, 27)",
    "Arrière": "rgb(145, 33, 33)",
};
export default function PlayerCard({
    player,
    captured,
    onToggleCapture,
    inTeam,
    onToggleTeam,

    // Choisir le type de carte
    variant = "normal",

    // Informations nécessaires pour Mon équipe
    poste,
    estSelectionne = false,
    numero = "",
    erreurNumero = "",

    // Actions possibles sur la carte
    onSelect,
    onChangeNumero,
    onValiderNumero,
    onMettreSurBanc,
    onRetirer,
}) {
    const router = useRouter();

    const { id, name, type, image, team } = player;

    const color = {
        ...COULEURS_COMMUNES,
        badge: TYPE_COLORS[type] || "#888888",
        border: TYPE_COLORS[type]
            ? COULEURS_COMMUNES.border
            : "#C2410C",
    };

    // Ouvrir la fiche du joueur
    const ouvrirJoueur = () => {
        router.push({
            pathname: "/players/[playerId]",
            params: { playerId: id },
        });
    };

    // Choisir la version terrain ou banc
    if (variant === "terrain" || variant === "banc") {
        return (
            <CarteEquipe
                joueur={player}
                surTerrain={variant === "terrain"}
                poste={poste}
                estSelectionne={estSelectionne}
                numero={numero}
                erreurNumero={erreurNumero}
                onSelect={onSelect}
                onChangeNumero={onChangeNumero}
                onValiderNumero={onValiderNumero}
                onAction={
                    variant === "terrain"
                        ? onMettreSurBanc
                        : onRetirer
                }
            />
        );
    }

    // Version normale pour l'accueil
    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: color.background,
                    borderColor: color.border,
                },
            ]}
        >
            <Pressable
                style={styles.content}
                onPress={ouvrirJoueur}
            >
                <View
                    style={[
                        styles.imageContainer,
                        { backgroundColor: color.circle },
                    ]}
                >
                    {image ? (
                        <Image
                            source={{ uri: image }}
                            style={styles.image}
                            resizeMode="contain"
                        />
                    ) : (
                        <Ionicons
                            name="person-outline"
                            size={60}
                            color="#888888"
                        />
                    )}
                </View>

                <View style={styles.infos}>

                    <Text style={styles.number}>
                        {team}
                    </Text>

                    <Text
                        style={styles.name}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                    >
                        {name}
                    </Text>

                    <View
                        style={[
                            styles.typeBadge,
                            { backgroundColor: color.badge },
                        ]}
                    >
                        <Text style={styles.typeText}>
                            {type}
                        </Text>
                    </View>

                </View>
            </Pressable>

            {/* Boutons de la carte */}
            <View style={styles.actions}>

                {/* Capturer le joueur */}
                <Pressable
                    onPress={onToggleCapture}
                    style={styles.button}
                    accessibilityLabel={
                        captured
                            ? "Retirer la capture"
                            : "Capturer le joueur"
                    }
                >
                    <Ionicons
                        name={
                            captured
                                ? "basketball"
                                : "basketball-outline"
                        }
                        size={34}
                        color={captured ? "#C2410C" : "#888888"}
                    />
                </Pressable>

                {/* Ajouter le joueur à mon équipe */}
                <Pressable
                    onPress={onToggleTeam}
                    style={styles.button}
                    accessibilityLabel={
                        inTeam
                            ? "Retirer de mon équipe"
                            : "Ajouter à mon équipe"
                    }
                >
                    <Ionicons
                        name={inTeam ? "checkmark" : "add"}
                        size={34}
                        color={inTeam ? "#388E3C" : "#888888"}
                    />
                </Pressable>

            </View>
        </View>
    );
}

// Composant commun aux cartes du terrain et du banc
// Composant commun aux titulaires et aux remplaçants
function CarteEquipe({
    joueur,
    surTerrain,
    poste,
    estSelectionne,
    numero,
    erreurNumero,
    onSelect,
    onChangeNumero,
    onValiderNumero,
    onAction,
}) {
    const couleur = COULEURS[joueur.type] || "#78716C";

    return (
        <View
            style={[
                styles.equipeCard,
                surTerrain
                    ? styles.terrainCard
                    : styles.bancCard,

                estSelectionne && styles.selectedCard,

                estSelectionne &&
                surTerrain &&
                styles.selectedTerrain,
            ]}
        >

            {/* Sélection du joueur */}
            <Pressable
                onPress={onSelect}
                style={styles.equipeMain}
            >

                {/* Cercle derrière la photo */}
                <View
                    style={[
                        styles.equipeImageWrap,
                        !surTerrain && styles.bancImageWrap,
                        { backgroundColor: `${couleur}22` },
                    ]}
                >
                    {joueur.image ? (
                        <Image
                            source={{ uri: joueur.image }}
                            style={[
                                styles.equipeImage,
                                !surTerrain && styles.bancImage,
                            ]}
                            resizeMode="contain"
                        />
                    ) : (
                        <Ionicons
                            name="person"
                            size={surTerrain ? 34 : 36}
                            color={couleur}
                        />
                    )}
                </View>

                {/* Nom du joueur */}
                <Text
                    style={[
                        styles.equipeName,
                        !surTerrain && styles.bancName,
                    ]}
                    numberOfLines={2}
                >
                    {joueur.name}
                </Text>

                {/* Poste naturel du joueur */}
                <Text
                    style={[
                        styles.equipePosition,
                        !surTerrain && styles.bancPosition,
                        { color: couleur },
                    ]}
                    numberOfLines={1}
                >
                    {joueur.type || "Poste inconnu"}
                </Text>

                {/* Avertissement si le joueur est mal placé */}
                {surTerrain &&
                    poste &&
                    joueur.type !== poste.id && (
                        <Text style={styles.positionWarning}>
                            ⚠ Hors poste naturel
                        </Text>
                    )}

                {/* Indication de sélection */}
                {estSelectionne && (
                    <Text
                        style={[
                            styles.selectedLabel,
                            !surTerrain && styles.bancSelectedLabel,
                        ]}
                    >
                        SÉLECTIONNÉ
                    </Text>
                )}

            </Pressable>

            {/* Numéro de maillot */}
            <View
                style={[
                    styles.numberEditor,
                    surTerrain
                        ? styles.terrainNumberEditor
                        : styles.bancNumberEditor,
                ]}
            >
                <Text style={styles.numberLabel}>
                    N°
                </Text>

                <TextInput
                    value={numero}
                    onChangeText={onChangeNumero}
                    onBlur={onValiderNumero}
                    onSubmitEditing={onValiderNumero}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholder="—"
                    placeholderTextColor="#A8A29E"
                    selectTextOnFocus
                    style={[
                        styles.numberInput,
                        !surTerrain && styles.bancNumberInput,
                        erreurNumero && styles.numberInputError,
                    ]}
                />
            </View>

            {/* Erreur si le numéro est déjà utilisé */}
            {erreurNumero ? (
                <Text style={styles.numberError}>
                    {erreurNumero}
                </Text>
            ) : null}

            {/* Bouton d'action */}
            <Pressable
                style={[
                    styles.equipeButton,
                    surTerrain
                        ? styles.terrainButton
                        : styles.bancButton,
                ]}
                onPress={onAction}
            >
                <Ionicons
                    name={
                        surTerrain
                            ? "arrow-down"
                            : "trash-outline"
                    }
                    size={surTerrain ? 14 : 13}
                    color="#FFFFFF"
                />

                <Text
                    style={[
                        styles.equipeButtonText,
                        !surTerrain && styles.bancButtonText,
                    ]}
                >
                    {surTerrain
                        ? "Mettre sur le banc"
                        : "Retirer"}
                </Text>

            </Pressable>

        </View>
    );
}
const styles = StyleSheet.create({

    // ========================================
    // CARTE NORMALE : PAGE D'ACCUEIL
    // ========================================

    // Rectangle principal
    card: {
        width: "48%",
        borderWidth: 2,
        borderRadius: 16,
        padding: 10,
        alignItems: "center",
    },

    // Contenu de la carte
    content: {
        width: "100%",
        alignItems: "center",
        gap: 8,
    },

    // Cercle derrière la photo
    imageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
    },

    // Photo du joueur
    image: {
        width: 110,
        height: 100,
    },

    // Informations du joueur
    infos: {
        width: "100%",
        alignItems: "center",
        gap: 6,
    },

    // Nom de l'équipe NBA
    number: {
        fontSize: 11,
        color: "#777777",
        textAlign: "center",
    },

    // Nom du joueur
    name: {
        width: "100%",
        fontSize: 16,
        fontWeight: "bold",
        color: "#222222",
        textAlign: "center",
    },

    // Badge du poste
    typeBadge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },

    // Texte du badge
    typeText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold",
    },

    // Conteneur des boutons
    actions: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 5,
    },

    // Boutons de capture et d'ajout
    button: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },


    // ========================================
    // STYLES COMMUNS : TERRAIN ET BANC
    // ========================================

    // Rectangle principal du joueur
    equipeCard: {
        backgroundColor: "#FFFCF8",
        borderRadius: 13,
        borderWidth: 2,
        borderColor: "#E7D8C8",
        alignItems: "center",
        elevation: 3,
    },

    // Contenu sélectionnable
    equipeMain: {
        width: "100%",
        alignItems: "center",
    },

    // Bordure du joueur sélectionné
    selectedCard: {
        borderColor: "#FDE047",
        borderWidth: 3,
        backgroundColor: "#FFF7CC",
    },

    // Cercle derrière la photo
    equipeImageWrap: {
        width: 62,
        height: 62,
        borderRadius: 31,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        marginBottom: 6,
    },

    // Photo du joueur
    equipeImage: {
        width: 60,
        height: 60,
    },

    // Nom du joueur
    equipeName: {
        color: "#172033",
        fontSize: 12,
        fontWeight: "900",
        textAlign: "center",
        minHeight: 30,
    },

    // Poste naturel du joueur
    equipePosition: {
        fontSize: 10,
        fontWeight: "800",
        marginTop: 2,
    },

    // Indication de sélection
    selectedLabel: {
        color: "#92400E",
        fontSize: 8,
        fontWeight: "900",
        marginTop: 3,
    },

    // Conteneur du numéro de maillot
    numberEditor: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
    },

    // Texte N°
    numberLabel: {
        color: "#78716C",
        fontSize: 10,
        fontWeight: "900",
    },

    // Champ de saisie du numéro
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

    // Bordure rouge en cas d'erreur
    numberInputError: {
        borderColor: "#DC2626",
        borderWidth: 1.5,
    },

    // Message d'erreur du numéro
    numberError: {
        color: "#DC2626",
        fontSize: 9,
        fontWeight: "800",
        textAlign: "center",
        marginTop: 4,
    },

    // Avertissement de mauvais poste
    positionWarning: {
        color: "#B45309",
        fontSize: 8,
        fontWeight: "900",
        textAlign: "center",
        marginTop: 3,
    },

    // Bouton commun aux titulaires et remplaçants
    equipeButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        backgroundColor: "#172033",
        borderRadius: 20,
    },

    // Texte du bouton
    equipeButtonText: {
        color: "#FFFFFF",
        fontSize: 9,
        fontWeight: "800",
    },


    // ========================================
    // PARTICULARITÉS : JOUEURS SUR LE TERRAIN
    // ========================================

    // Dimensions de la carte
    terrainCard: {
        width: "100%",
        maxWidth: 150,
        minHeight: 178,
        padding: 8,
        justifyContent: "flex-start",
    },

    // Agrandir légèrement le joueur sélectionné
    selectedTerrain: {
        transform: [{ scale: 1.03 }],
    },

    // Position du numéro
    terrainNumberEditor: {
        alignSelf: "center",
        marginTop: 7,
        width: "auto",
    },

    // Bouton Mettre sur le banc
    terrainButton: {
        paddingHorizontal: 11,
        paddingVertical: 6,
        marginTop: 8,
    },


    // ========================================
    // PARTICULARITÉS : JOUEURS SUR LE BANC
    // ========================================

    // Dimensions de la carte
    bancCard: {
        width: 145,
        minHeight: 205,
        padding: 9,
        justifyContent: "space-between",
    },

    // Cercle de la photo plus grand
    bancImageWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        marginBottom: 8,
    },

    // Photo plus grande
    bancImage: {
        width: 70,
        height: 70,
    },

    // Hauteur du nom
    bancName: {
        minHeight: 32,
    },

    // Espacement du poste
    bancPosition: {
        marginTop: 4,
    },

    // Espacement du texte SÉLECTIONNÉ
    bancSelectedLabel: {
        marginTop: 5,
    },

    // Position du numéro
    bancNumberEditor: {
        marginTop: 8,
        marginBottom: 8,
    },

    // Hauteur du champ de saisie
    bancNumberInput: {
        height: 27,
    },

    // Bouton Retirer
    bancButton: {
        width: "100%",
        paddingVertical: 7,
        paddingHorizontal: 8,
        marginTop: 4,
    },

    // Taille du texte du bouton Retirer
    bancButtonText: {
        fontSize: 10,
    },

});