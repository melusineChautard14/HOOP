import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  getDonnees,
  toggleEquipe,
} from "../../api/storage";
import PlayerCard from "../../componets/playerCard";
import Titre from "../../componets/titre";
// Les cinq postes au basket
const POSTES = [
"Meneur",
"Arrière",
"Ailier",
"Ailier fort",
"Pivot",
];
// Couleur de chaque catégorie
const POSTE_COLORS = {
"Meneur": "#1976D2",
"Arrière": "#D32F2F",
"Ailier": "#E67E22",
"Ailier fort": "#8E24AA",
"Pivot": "#388E3C",
"Autres": "#777777",
};
export default function MonEquipe() {
const [equipe, setEquipe] = useState([]);
const [chargement, setChargement] = useState(true);
const [erreur, setErreur] = useState(false);
// Charger l'équipe à chaque ouverture de l'onglet
useFocusEffect(
useCallback(() => {
let actif = true;
async function chargerEquipe() {
setChargement(true);
setErreur(false);
try {
const data = await getDonnees();
if (actif) {
setEquipe(data.equipe);
}
} catch (error) {
console.error(error);
if (actif) {
setErreur(true);
}
} finally {
if (actif) {
setChargement(false);
}
}
}
chargerEquipe();
return () => {
actif = false;
};
}, [])
);
// Retirer un joueur de l'équipe
async function retirerJoueur(joueur) {
try {
const data = await toggleEquipe(joueur);
setEquipe(data.equipe);
} catch (error) {
console.error(error);
Alert.alert(
"Erreur",
"Impossible de modifier l'équipe"
);
}
}
// Ajouter une catégorie si un poste est inconnu
const postes = equipe.some(
(joueur) => !POSTES.includes(joueur.type)
)
? [...POSTES, "Autres"]
: POSTES;
return (
<ScrollView
style={styles.container}
contentContainerStyle={styles.contenu}
showsVerticalScrollIndicator={false}
>
/* Logo HOOP /
<View style={styles.logo}>
<Titre texte="HOOP" />
</View>
/* Titre de la page /
<View style={styles.header}>
<Text style={styles.title}>
Mon équipe
</Text>
<Text style={styles.compteur}>
{equipe.length} joueur(s) dans mon équipe
</Text>
</View>
{chargement ? (
<ActivityIndicator
size="large"
color="#F08030"
/>
) : erreur ? (
<Text style={styles.posteVide}>
Impossible de charger ton équipe.
</Text>
) : (
<View>
/* Message si l'équipe est vide /
{equipe.length === 0 && (
<View style={styles.equipeVide}>
<Ionicons
name="basketball-outline"
size={55}
color="#F08030"
/>
<Text style={styles.messageVide}>
Ton équipe est vide
</Text>
<Text style={styles.explication}>
Clique sur le bouton + depuis
l'accueil pour ajouter un joueur.
</Text>
</View>
)}
/* Affichage par poste /
{postes.map((poste) => {
const joueursPoste = equipe.filter(
(joueur) =>
poste === "Autres"
? !POSTES.includes(joueur.type)
: joueur.type === poste
);
return (
<View
key={poste}
style={styles.section}
>
/* Titre du poste /
<View style={styles.headerPoste}>
<Text
style={[
styles.titrePoste,
{
color:
POSTE_COLORS[poste],
},
]}
>
{poste}
</Text>
<Text style={styles.nombrePoste}>
{joueursPoste.length} joueur(s)
</Text>
</View>
/* Cartes des joueurs /
<View style={styles.ligneJoueurs}>
{joueursPoste.map((joueur) => (
<PlayerCard
key={joueur.id}
player={joueur}
compact={true}
inTeam={true}
onToggleTeam={() =>
retirerJoueur(joueur)
}
/>
))}
</View>
/* Si aucun joueur à ce poste /
{joueursPoste.length === 0 && (
<Text style={styles.posteVide}>
Aucun joueur à ce poste
</Text>
)}
</View>
);
})}
</View>
)}
</ScrollView>
);
}
const styles = StyleSheet.create({
container: {
flex: 1,
backgroundColor: "#F8F5EF",
},
contenu: {
padding: 20,
paddingBottom: 30,
},
logo: {
alignItems: "center",
paddingBottom: 15,
},
header: {
alignItems: "center",
borderTopWidth: 1,
borderBottomWidth: 1,
borderColor: "#CCCCCC",
paddingVertical: 20,
marginBottom: 25,
},
title: {
fontSize: 32,
fontWeight: "bold",
color: "#151B2B",
},
compteur: {
fontSize: 14,
color: "#777777",
marginTop: 8,
},
section: {
marginBottom: 25,
},
headerPoste: {
flexDirection: "row",
justifyContent: "space-between",
alignItems: "center",
borderBottomWidth: 1,
borderBottomColor: "#DDDDDD",
paddingBottom: 8,
marginBottom: 12,
},
titrePoste: {
fontSize: 20,
fontWeight: "bold",
},
nombrePoste: {
fontSize: 12,
color: "#777777",
},
ligneJoueurs: {
flexDirection: "row",
flexWrap: "wrap",
gap: 8,
},
posteVide: {
fontSize: 13,
fontStyle: "italic",
color: "#999999",
paddingVertical: 15,
},
equipeVide: {
backgroundColor: "#FFFFFF",
borderRadius: 15,
alignItems: "center",
padding: 20,
marginBottom: 25,
gap: 10,
},
messageVide: {
fontSize: 18,
fontWeight: "bold",
color: "#151B2B",
},
explication: {
fontSize: 14,
color: "#777777",
textAlign: "center",
},
})
