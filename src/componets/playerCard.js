import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

// Couleurs en fonction du poste
const TYPE_COLORS = {
    "Ailier": {
       background: "rgba(194, 64, 12, 0.2)",
        border: "rgba(194, 64, 12, 0.5)",
        badge: "rgb(120, 63, 39)",
        circle: "rgba(194, 64, 12, 0.54)",
    },
    "Meneur": {
        background: "rgba(194, 64, 12, 0.2)",
        border: "rgba(194, 64, 12, 0.5)",
        badge: "rgb(194, 65, 12)",
        circle: "rgba(194, 64, 12, 0.54)",
    },
    "Pivot": {
       background: "rgba(194, 64, 12, 0.2)",
        border: "rgba(194, 64, 12, 0.5)",
        badge: "rgb(89, 107, 69)",
        circle: "rgba(194, 64, 12, 0.54)",
    },
    "Ailier fort": {
        background: "rgba(194, 64, 12, 0.2)",
        border: "rgba(194, 64, 12, 0.5)",
        badge: "rgba(24, 24, 27)",
        circle: "rgba(194, 64, 12, 0.54)",
    },
    "Arrière": {
        background: "rgba(194, 64, 12, 0.2)",
        border: "rgba(194, 64, 12, 0.5)",
        badge: "rgb(145, 33, 33)",
        circle: "rgba(194, 64, 12, 0.54)",
    },
};

export default function PlayerCard({
    player,
    captured,
    onToggleCapture,
    inTeam,
    onToggleTeam,
    compact = false,
}) {
    const router = useRouter();

    const { id, name, type, image, team } = player;

    const color = TYPE_COLORS[type] || {
        background: "rgb(194, 65, 12, 0.2)",
        border: "#C2410C",
        badge: "#888888",
        circle: "rgba(194, 64, 12, 0.54)",
    };

    // Ouvrir la fiche du joueur
    const ouvrirJoueur = () => {
        router.push({
            pathname: "/players/[playerId]",
            params: { playerId: id },
        });
    };

    // Version compacte pour Mon équipe
    if (compact) {
        return (
            <View
                style={[
                    styles.compactCard,
                    {
                        backgroundColor: color.background,
                        borderColor: color.border,
                    },
                ]}
            >
                <Pressable
                    style={styles.compactContent}
                    onPress={ouvrirJoueur}
                >
                    <Text
                        style={styles.compactName}
                        numberOfLines={2}
                    >
                        {name}
                    </Text>

                    <View
                        style={[
                            styles.compactImageContainer,
                            { backgroundColor: color.circle },
                        ]}
                    >
                        {image ? (
                            <Image
                                source={{ uri: image }}
                                style={styles.compactImage}
                                resizeMode="contain"
                            />
                        ) : (
                            <Ionicons
                                name="person-outline"
                                size={40}
                                color="#888888"
                            />
                        )}
                    </View>

                    <Text
                        style={styles.number}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                    >
                        {player.jerseyNumber != null &&
                        player.jerseyNumber !== ""
                            ? `N° ${player.jerseyNumber}`
                            : `ID : ${id}`}
                    </Text>
                </Pressable>

                {/* Retirer le joueur de mon équipe */}
                <Pressable
                    style={styles.compactButton}
                    onPress={onToggleTeam}
                    accessibilityLabel="Retirer de mon équipe"
                >
                    <Ionicons
                        name="checkmark"
                        size={28}
                        color="#388E3C"
                    />
                </Pressable>
            </View>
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

const styles = StyleSheet.create({
    // Carte normale
    card: {
        width: "48%",
        borderWidth: 2,
        borderRadius: 16,
        padding: 10,
        alignItems: "center",
    },

    content: {
        width: "100%",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
    },

    imageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
    },

    image: {
        width: 110,
        height: 100,
    },

    infos: {
        width: "100%",
        alignItems: "center",
        gap: 6,
    },

    number: {
        fontSize: 11,
        color: "#777777",
        textAlign: "center",
    },

    name: {
        width: "100%",
        fontSize: 16,
        fontWeight: "bold",
        color: "#222222",
        textAlign: "center",
    },

    typeBadge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },

    typeText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold",
    },

    actions: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 5,
    },

    button: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },

    // Carte compacte
    compactCard: {
        width: "31%",
        borderWidth: 2,
        borderRadius: 12,
        padding: 6,
        alignItems: "center",
    },

    compactContent: {
        width: "100%",
        alignItems: "center",
        gap: 6,
    },

    compactName: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#222222",
        textAlign: "center",
        minHeight: 32,
    },

    compactImageContainer: {
        width: 65,
        height: 65,
        borderRadius: 35,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
    },

    compactImage: {
        width: 70,
        height: 65,
    },

    compactButton: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },
});