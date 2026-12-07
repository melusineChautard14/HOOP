import AsyncStorage from "@react-native-async-storage/async-storage";

// Clé utilisée pour sauvegarder les données de HOOP
const STORAGE_KEY = "@HOOP/donnees";

// File d'attente pour éviter les conflits de sauvegarde
let sauvegardeEnCours = Promise.resolve();

// Lire les données enregistrées
async function lireDonnees() {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    if (data === null) {
        return {
            captures: [],
            equipe: [],
        };
    }

    return JSON.parse(data);
}

// Récupérer les captures et l'équipe
export async function getDonnees() {
    await sauvegardeEnCours;
    return await lireDonnees();
}

// Modifier et sauvegarder les données
function modifierDonnees(modification) {
    const operation = sauvegardeEnCours.then(async () => {
        const donnees = await lireDonnees();

        const nouvellesDonnees = modification(donnees);

        await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(nouvellesDonnees)
        );

        return nouvellesDonnees;
    });

    sauvegardeEnCours = operation.catch(() => {});

    return operation;
}

// Capturer ou retirer un joueur
export function toggleCapture(id) {
    return modifierDonnees((donnees) => ({
        ...donnees,

        captures: donnees.captures.includes(id)
            ? donnees.captures.filter((playerId) => playerId !== id)
            : [...donnees.captures, id],
    }));
}

// Ajouter ou retirer un joueur de mon équipe
export function toggleEquipe(player) {
    return modifierDonnees((donnees) => ({
        ...donnees,

        equipe: donnees.equipe.some(
            (joueur) => joueur.id === player.id
        )
            ? donnees.equipe.filter(
                (joueur) => joueur.id !== player.id
            )
            : [...donnees.equipe, player],
    }));
}