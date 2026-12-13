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
  const [donnees, setDonnees] = useState({
    captures: [],
    equipe: [],
    composition: {},
  });

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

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
      <View style={styles.blocHaut}>
        <Ionicons
          name="trophy-outline"
          size={28}
          color="#C2410C"
          style={styles.trophee}
        />

        <View style={styles.photoContainer}>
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

              <Line
                x1={380}
                y1={10}
                x2={380}
                y2={430}
                stroke="#363638"
                strokeWidth={4}
              />

              <Path
                d="M10 122 H150 V318 H10"
                fill="none"
                stroke="#363638"
                strokeWidth={4}
              />

              <Path
                d="M750 122 H610 V318 H750"
                fill="none"
                stroke="#363638"
                strokeWidth={4}
              />

              <Path
                d="M10 32 C340 177 340 263 10 408"
                fill="none"
                stroke="#363638"
                strokeWidth={4}
              />

              <Path
                d="M750 32 C420 177 420 263 750 408"
                fill="none"
                stroke="#363638"
                strokeWidth={4}
              />
            </Svg>
          </View>

          <View style={styles.aureole}>
            <Image
              source={require("./joueur-lakers.png")}
              style={styles.image}
              resizeMode="contain"
            />
          </View>
        </View>

        <Text style={styles.title}>
          HOOP
        </Text>

        <View style={styles.statistiques}>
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

          <View style={styles.separateurStat} />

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

        {erreur && (
          <Text style={styles.messageErreur}>
            Impossible de charger les statistiques.
          </Text>
        )}
      </View>

      <View style={styles.blocBas}>
        <View style={styles.fondEtoile}>
          <Ionicons
            name="star-outline"
            size={28}
            color="#C2410C"
          />
        </View>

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
  page: {
    flex: 1,
    backgroundColor: "#F5F1E8",
    padding: 10,
  },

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

  trophee: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 2,
  },

  photoContainer: {
    width: "100%",
    maxWidth: 440,
    height: 200,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },

  terrain: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },

  aureole: {
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: "#C2410C",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    zIndex: 1,
  },

  image: {
    width: 180,
    height: 180,
    marginTop: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 20,
    color: "#FFFFFF",
    width: "100%",
    textAlign: "center",
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#FFFFFF",
  },

  statistiques: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },

  statistique: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  nombreStat: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  labelStat: {
    fontSize: 13,
    color: "#E7E0D4",
    textAlign: "center",
  },

  separateurStat: {
    width: 1,
    height: 75,
    backgroundColor: "#363638",
  },

  messageErreur: {
    fontSize: 12,
    color: "#E7E0D4",
    textAlign: "center",
    marginTop: 10,
  },

  blocBas: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  fondEtoile: {
    width: 55,
    height: 55,
    backgroundColor: "#F5F1E8",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  infosFavori: {
    flex: 1,
    gap: 4,
  },

  labelFavori: {
    fontSize: 14,
    color: "#78716C",
  },

  nomFavori: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#18181B",
  },
});
