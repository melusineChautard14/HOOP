import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { getPlayer } from "../../api/api";

export default function PlayerDetail() {
  const { playerId } = useLocalSearchParams();

  const [player, setPlayer] = useState(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    async function charger() {
      try {
        setPlayer(null);
        setErreur(false);

        // Récupération du joueur depuis TheSportsDB
        const data = await getPlayer(playerId);

        if (!data) {
          throw new Error("Joueur introuvable");
        }

        setPlayer(data);

      } catch (error) {
        console.error(error);
        setErreur(true);
      }
    }

    charger();
  }, [playerId]);

  // Affichage en cas d'erreur
  if (erreur) {
    return (
      <View style={styles.container}>
        <Text>Impossible de charger le joueur.</Text>
      </View>
    );
  }

  // Affichage pendant le chargement
  if (player === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#F08030"
        />
        <Text>Chargement du joueur...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: player.name,
        }}
      />

      {player.image ? (
        <Image
          source={{ uri: player.image }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <Ionicons
          name="person-outline"
          size={150}
          color="#18aba1"
        />
      )}

      <Text style={styles.number}>
        ID : {player.id}
      </Text>

      <Text style={styles.name}>
        {player.name}
      </Text>

      <View style={styles.badge}>
        <Text style={styles.type}>
          {player.type}
        </Text>
      </View>

      <Text style={styles.info}>
        Équipe : {player.team || "Non renseignée"}
      </Text>

      <Text style={styles.info}>
        Nationalité : {player.nationality || "Non renseignée"}
      </Text>

      <Text style={styles.info}>
        Naissance : {player.birthDate || "Non renseignée"}
      </Text>

      <Text style={styles.info}>
        Taille : {player.height || "Non renseignée"}
      </Text>

      <Text style={styles.info}>
        Poids : {player.weight || "Non renseigné"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F5EF",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 12,
  },

  image: {
    width: 250,
    height: 250,
  },

  number: {
    fontSize: 18,
    color: "#666666",
  },

  name: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#151B2B",
    textAlign: "center",
  },

  badge: {
    backgroundColor: "#F08030",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },

  type: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  info: {
    fontSize: 18,
    color: "#333333",
    textAlign: "left",
  },
});
