import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";
import Titre from "../../componets/titre";

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: true,
                headerTitle: () => <Titre texte="HOOP" />,
                headerTitleAlign: "center",
                headerStyle: {
                    backgroundColor: "#C2410C",
                },
                headerShadowVisible: false,

                tabBarActiveTintColor: "#C2410C",
                tabBarInactiveTintColor: "#777777",
                tabBarStyle: {
                    backgroundColor: "#FFFFFF",
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "accueil",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="home-outline"
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="monEquipe"
                options={{
                    title: "mon équipe",
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons
                            name="basketball-hoop-outline"
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="monProfil"
                options={{
                    title: "Profil",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="person"
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}