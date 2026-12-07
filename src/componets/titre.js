import { StyleSheet, Text } from "react-native";

export default function Titre({ texte = "HOOP" }) {
    return (
        <Text style={styles.title}>
            {texte}
        </Text>
    );
}

const styles = StyleSheet.create({
    title: {
        fontWeight: "bold",
        fontSize: 32,
        color: "#F08030",
        textAlign: "center",
        letterSpacing: 4,
    },
});