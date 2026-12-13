import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
Image,
StyleSheet,
Text,
View,
} from "react-native";
import Svg, { Line, Path, Rect } from "react-native-svg";
import {
compterTitulaires,
getDonnees,
} from "../../api/storage";
export default function Profil() {
// Données sauvegardées de l'utilisateur
const [donnees, setDonnees] = useState({
captures: [],
equipe: [],
composition: {},
});
const [chargement, setChargement] = useState(true);
const [erreur, setErreur] = useState(false);
// Récupération des données à chaque ouverture du profil
useFocusEffect(
useCallback(() => {
let actif = true;
async function chargerDonnees() {
setChargement(true);
setErreur(false);
try {
const data = await getDonnees();
if (actif) {
setDonnees(data);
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
chargerDonnees();
return () => {
actif = false;
};
}, [])
);
return (
<View style={styles.page}>
{/* Rectangle noir principal /}
<View style={styles.blocHaut}>
{/* Trophée en haut à droite /}
<Ionicons
name="trophy-outline"
size={28}
color="#C2410C"
style={styles.trophee}
/>
{/* Conteneur de la photo et du terrain /}
<View style={styles.photoContainer}>
{/* Terrain de basket en arrière-plan /}
<View
style={styles.terrain}
pointerEvents="none"
>
<Svg
width="100%"
height="100%"
viewBox="0 0 760 440"
preserveAspectRatio="xMidYMin meet"
>
{/* Bordures extérieures du terrain /}
<Rect
x={10}
y={10}
width={740}
height={420}
rx={8}
fill="none"
stroke="#363638"
strokeWidth={4}
/>
{/* Ligne centrale du terrain /}
<Line
x1={380}
y1={10}
x2={380}
y2={430}
stroke="#363638"
strokeWidth={4}
/>
{/* Raquette de gauche /}
<Path
d="M10 122 H150 V318 H10"
fill="none"
stroke="#363638"
strokeWidth={4}
/>
{/* Raquette de droite /}
<Path
d="M750 122 H610 V318 H750"
fill="none"
stroke="#363638"
strokeWidth={4}
/>
{/* Courbe du terrain à gauche /}
<Path
d="M10 32 C340 177 340 263 10 408"
fill="none"
stroke="#363638"
strokeWidth={4}
/>
{/* Courbe du terrain à droite /}
<Path
d="M750 32 C420 177 420 263 750 408"
fill="none"
stroke="#363638"
strokeWidth={4}
/>
</Svg>
</View>
{/* Cercle orange derrière la photo /}
<View style={styles.aureole}>
{/* Photo de profil /}
<Image
source={require("./joueur-lakers.png")}
style={styles.image}
resizeMode="contain"
/>
</View>
</View>
{/* Nom de l'utilisateur /}
<Text style={styles.title}>
HOOP
</Text>
{/* Statistiques sous la ligne blanche /}
<View style={styles.statistiques}>
{/* Nombre de joueurs capturés /}
<View style={styles.statistique}>
<Ionicons
name="basketball"
size={28}
color="#C2410C"
/>
<Text style={styles.nombreStat}>
{chargement || erreur
? "—"
: donnees.captures.length}
</Text>
<Text style={styles.labelStat}>
Joueurs liker
</Text>
</View>
{/* Ligne verticale de séparation /}
<View style={styles.separateurStat} />
{/* Nombre de joueurs dans mon équipe /}
<View style={styles.statistique}>
<Ionicons
name="people-outline"
size={28}
color="#C2410C"
/>
<Text style={styles.nombreStat}>
{chargement || erreur
? "—"
: `${compterTitulaires(donnees)}/5`}
</Text>
<Text style={styles.labelStat}>
Sur le terrain
</Text>
</View>
</View>
{/* Message si les données ne sont pas récupérées /}
{erreur && (
<Text style={styles.messageErreur}>
Impossible de charger les statistiques.
</Text>
)}
</View>
{/* Carte blanche du joueur préféré /}
<View style={styles.blocBas}>
{/* Rectangle contenant l'étoile /}
<View style={styles.fondEtoile}>
<Ionicons
name="star-outline"
size={28}
color="#C2410C"
/>
</View>
{/* Informations du joueur préféré /}
<View style={styles.infosFavori}>
<Text style={styles.labelFavori}>
Mon joueur préféré
</Text>
<Text style={styles.nomFavori}>
Charles BAUDY
</Text>
</View>
</View>
</View>
);
}
const styles = StyleSheet.create({
// Arrière-plan général de la page
page: {
flex: 1,
backgroundColor: "#F5F1E8",
padding: 10,
},
// Grand rectangle noir avec bordure orange
blocHaut: {
backgroundColor: "#18181B",
borderRadius: 20,
borderWidth: 3,
borderColor: "#C2410C",
padding: 15,
paddingTop: 50,
marginBottom: 20,
marginTop: 20,
alignItems: "center",
overflow: "hidden",
position: "relative",
},
// Position du trophée en haut à droite
trophee: {
position: "absolute",
top: 10,
right: 15,
zIndex: 2,
},
// Zone contenant le terrain et la photo
photoContainer: {
width: "100%",
maxWidth: 440,
height: 200,
position: "relative",
alignItems: "center",
justifyContent: "center",
},
// Positionnement du terrain en arrière-plan
terrain: {
position: "absolute",
top: 0,
left: 0,
right: 0,
bottom: 0,
zIndex: 0,
},
// Cercle orange placé devant le terrain
aureole: {
width: 160,
height: 160,
borderRadius: 100,
backgroundColor: "#C2410C",
alignItems: "center",
justifyContent: "center",
// Coupe la photo si elle dépasse du cercle
overflow: "hidden",
// Place le cercle devant le terrain
zIndex: 1,
},
// Dimensions et position de la photo
image: {
width: 180,
height: 180,
marginTop: 20,
},
// Nom de l'utilisateur et ligne blanche
title: {
fontSize: 28,
fontWeight: "bold",
marginBottom: 20,
marginTop: 20,
color: "#FFFFFF",
width: "100%",
textAlign: "center",
// Espace entre le titre et la ligne
paddingBottom: 15,
// Ligne blanche sous le titre
borderBottomWidth: 1,
borderBottomColor: "#FFFFFF",
},
// Conteneur des deux statistiques
statistiques: {
width: "100%",
flexDirection: "row",
alignItems: "center",
paddingVertical: 5,
},
// Conteneur individuel de chaque statistique
statistique: {
flex: 1,
alignItems: "center",
justifyContent: "center",
gap: 8,
},
// Style des chiffres des compteurs
nombreStat: {
fontSize: 30,
fontWeight: "bold",
color: "#FFFFFF",
},
// Texte situé sous chaque compteur
labelStat: {
fontSize: 13,
color: "#E7E0D4",
textAlign: "center",
},
// Ligne verticale entre les deux compteurs
separateurStat: {
width: 1,
height: 75,
backgroundColor: "#363638",
},
// Message en cas d'erreur de chargement
messageErreur: {
fontSize: 12,
color: "#E7E0D4",
textAlign: "center",
marginTop: 10,
},
// Rectangle blanc sous la carte noire
blocBas: {
backgroundColor: "#FFFFFF",
borderRadius: 16,
padding: 15,
flexDirection: "row",
alignItems: "center",
gap: 12,
},
// Petit rectangle crème derrière l'étoile
fondEtoile: {
width: 55,
height: 55,
backgroundColor: "#F5F1E8",
borderRadius: 14,
alignItems: "center",
justifyContent: "center",
},
// Conteneur des deux textes du joueur préféré
infosFavori: {
flex: 1,
gap: 4,
},
// Texte secondaire du joueur préféré
labelFavori: {
fontSize: 14,
color: "#78716C",
},
// Nom du joueur préféré
nomFavori: {
fontSize: 18,
fontWeight: "bold",
color: "#18181B",
},
});