import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Profil() {
  return (


    <View style={styles.container}>

        <Image
        source={require("./joueur-lakers.png")}
        style={styles.image}
        resizeMode="contain"
      />

      <Text style={styles.title}>Mon Profil</Text>

      <Text style={styles.text}>
        Prénom : HOOP
      </Text>

      <Text style={styles.text}>
        Mon joueur préféré : Charles BAUDY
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
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 20,
    color: "#151B2B",
  },

  text: {
    fontSize: 18,
    marginBottom: 15,
    color: "#333333",
  },

  image: {
    width: 220,
    height: 220,
  },
});