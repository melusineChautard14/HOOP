import { Stack } from "expo-router";

export default function RootLayout() {
    return (
        <Stack>
            <Stack.Screen
                name="(tabs)"
                options={{ headerShown: false }}
            />

            <Stack.Screen
                name="players/[playerId]"
                options={{
                    title: "Joueur",
                    headerTintColor: "#F08030",
                }}
            />
        </Stack>
    );
}