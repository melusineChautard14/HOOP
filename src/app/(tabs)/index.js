
import { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import PlayerCard from "../../componets/playerCard";
import Titre from "../../componets/titre";
import { PLAYERS } from "../../data/player";

export default function Index() {
  const [recherche, setRecherche] = useState("");
  const [joueurs, setJoueurs] = useState(PLAYERS);
  const [captures, setCaptures] = useState([]);

  // Capturer ou retirer un joueur
  const toggleCapture = (number) => {
    setCaptures((prev) =>
      prev.includes(number)
        ? prev.filter((id) => id !== number)
        : [...prev, number]
    );
  };

  // Recherche par nom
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
      </View>

      <Text style={styles.compteur}>
        Joueurs capturés : {captures.length}/{joueurs.length}
      </Text>

  
<FlatList
  data={joueursFiltres}
  numColumns={2}
  columnWrapperStyle={styles.colonnes}
  keyExtractor={(item) => item.number.toString()}
  renderItem={({ item }) => (
    <PlayerCard
      player={item}
      captured={captures.includes(item.number)}
      onToggleCapture={() => toggleCapture(item.number)}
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

  compteur: {
    fontWeight: "bold",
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
});
