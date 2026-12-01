import { useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import PlayerCard from "../components/PlayerCard";
import Titre from "../components/Titre";

export default function Index() {
  const [recherche, setRecherche] = useState("");
  const [joueurs, setJoueurs] = useState([]);

  // Plus tard :
  // - récupérer les joueurs avec l'API
  // - appliquer les filtres
  // - gérer les favoris

  const joueursFiltres = joueurs.filter((joueur) =>
    joueur.name.toLowerCase().includes(recherche.toLowerCase())
  );

  return (
    <View style={styles.container}>

      <Titre texte="HOOP" />

      <TextInput
        style={styles.recherche}
        placeholder="Rechercher un joueur..."
        value={recherche}
        onChangeText={setRecherche}
      />

      <View style={styles.filtres}>
        <Text>Filtres :</Text>

        {/* On ajoutera les boutons de filtres ici */}
        {/* Équipe / Taille / Favoris / etc. */}
      </View>

      <FlatList
        data={joueursFiltres}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PlayerCard
            joueur={item}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.message}>
            Aucun joueur à afficher
          </Text>
        }
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  recherche: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginVertical: 15,
  },

  filtres: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },

  message: {
    textAlign: "center",
    marginTop: 30,
  },
});