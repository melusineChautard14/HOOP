import { Ionicons } from "@expo/vector-icons";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

// URL des images officielles de la NBA
const API = "https://cdn.nba.com/headshots/nba/latest/260x190/";

// Couleurs en fonction du poste du joueur
const TYPE_COLORS = {
  "Ailier": {
    background: "#FFF1DF",
    border: "#FFB74D",
    badge: "#E67E22",
    circle: "#FFE0B2",
  },
  "Meneur": {
    background: "#E3F2FD",
    border: "#64B5F6",
    badge: "#1976D2",
    circle: "#BBDEFB",
  },
  "Pivot": {
    background: "#E8F5E9",
    border: "#81C784",
    badge: "#388E3C",
    circle: "#C8E6C9",
  },
  "Ailier fort": {
    background: "#F3E5F5",
    border: "#BA68C8",
    badge: "#8E24AA",
    circle: "#E1BEE7",
  },
  "Arrière": {
    background: "#FFEBEE",
    border: "#E57373",
    badge: "#D32F2F",
    circle: "#FFCDD2",
  },
};

export default function PlayerCard({
  player,
  captured,
  onToggleCapture,
}) {
  const { number, name, type } = player;

  const color = TYPE_COLORS[type] || {
    background: "#F5F5F5",
    border: "#DDDDDD",
    badge: "#888888",
    circle: "#EEEEEE",
  };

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
      <View style={styles.content}>
        <View
          style={[
            styles.imageContainer,
            { backgroundColor: color.circle },
          ]}
        >
          <Image
            source={{ uri: `${API}${number}.png` }}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        <View style={styles.infos}>
          <Text style={styles.number}>
            N° {number}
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
      </View>

       <Pressable
      onPress={onToggleCapture}
      style={styles.button}
      accessibilityLabel={captured ? "Retirer le joueur" : "Capturer le joueur"}
    >
      <Ionicons
        name={captured ? "basketball" : "basketball-outline"}
        size={34}
        color={captured ? "#F08030" : "#888888"}
      />
    </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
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

  button: {
    width: 44,
    height: 44,
    marginTop: 5,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "flex-start",
  },
});
