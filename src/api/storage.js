import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@HOOP/donnees";

// Les cinq postes disponibles sur le terrain
export const POSTES_EQUIPE = [
    "Meneur",
    "Arrière",
    "Ailier",
    "Ailier fort",
    "Pivot",
];

// File d'attente pour éviter les conflits de sauvegarde
let sauvegardeEnCours = Promise.resolve();

// Récupérer l'identifiant d'un joueur
const idJoueur = (joueur) => String(joueur?.id ?? joueur);

// Limiter les numéros de maillot à deux chiffres
function nettoyerNumero(valeur) {
    return String(valeur ?? "")
        .replace(/\D/g, "")
        .slice(0, 2);
}

// Permet de considérer 01 et 1 comme le même numéro
function numeroComparable(valeur) {
    return valeur === "" ? "" : String(Number(valeur));
}

// Adapter les anciennes sauvegardes au nouveau système
function normaliserDonnees(data) {
    const equipe = Array.isArray(data.equipe)
        ? data.equipe
        : [];

    const captures = Array.isArray(data.captures)
        ? data.captures
        : [];

    const composition = {};
    const places = new Set();

    const ancienneComposition =
        data.composition &&
        typeof data.composition === "object";

    // Vérifier les joueurs présents sur chaque poste
    for (const poste of POSTES_EQUIPE) {
        const ancien = data.composition?.[poste];

        const joueur = ancienneComposition
            ? equipe.find(
                j => ancien != null &&
                    idJoueur(j) === idJoueur(ancien)
            )
            : equipe.find(
                j => j.type === poste &&
                    !places.has(idJoueur(j))
            );

        const id = joueur ? idJoueur(joueur) : null;

        composition[poste] =
            id !== null && !places.has(id)
                ? id
                : null;

        if (composition[poste] !== null) {
            places.add(id);
        }
    }

    const numeros = {};
    const pris = new Set();

    // Donner la priorité aux numéros personnalisés
    const joueursTries = [...equipe].sort((a, b) =>
        Number(
            Object.prototype.hasOwnProperty.call(
                data.numeros ?? {},
                idJoueur(b)
            )
        ) -
        Number(
            Object.prototype.hasOwnProperty.call(
                data.numeros ?? {},
                idJoueur(a)
            )
        )
    );

    // Vérifier que les numéros ne sont pas en double
    for (const joueur of joueursTries) {
        const id = idJoueur(joueur);

        const numero = nettoyerNumero(
            data.numeros?.[id] ?? joueur.jerseyNumber
        );

        const comparable = numeroComparable(numero);

        numeros[id] =
            comparable !== "" && pris.has(comparable)
                ? ""
                : numero;

        if (numeros[id] !== "") {
            pris.add(comparable);
        }
    }

    return {
        ...data,
        captures,
        equipe,
        composition,
        numeros,
    };
}

// Lire les données enregistrées
async function lireDonnees() {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    return normaliserDonnees(
        data === null ? {} : JSON.parse(data)
    );
}

// Récupérer les données sauvegardées
export async function getDonnees() {
    await sauvegardeEnCours;

    return lireDonnees();
}

// Modifier et sauvegarder les données
function modifierDonnees(modification) {
    const operation = sauvegardeEnCours.then(async () => {
        const donnees = await lireDonnees();

        const nouvellesDonnees = normaliserDonnees(
            modification(donnees)
        );

        await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(nouvellesDonnees)
        );

        return nouvellesDonnees;
    });

    sauvegardeEnCours = operation.catch(() => {});

    return operation;
}

// Capturer ou retirer un joueur de la collection
export function toggleCapture(id) {
    return modifierDonnees(donnees => ({
        ...donnees,

        captures: donnees.captures.includes(id)
            ? donnees.captures.filter(
                playerId => playerId !== id
            )
            : [...donnees.captures, id],
    }));
}

// Supprimer un joueur et son numéro de maillot
function sansJoueur(donnees, id) {
    const numeros = { ...donnees.numeros };

    delete numeros[id];

    return {
        ...donnees,

        equipe: donnees.equipe.filter(
            j => idJoueur(j) !== id
        ),

        numeros,
    };
}

// Retirer définitivement un joueur de l'équipe
export function retirerJoueur(id) {
    return modifierDonnees(donnees =>
        sansJoueur(donnees, String(id))
    );
}

// Ajouter ou retirer un joueur depuis l'accueil
export function toggleEquipe(player) {
    return modifierDonnees(donnees => {
        const id = idJoueur(player);

        // Si le joueur existe déjà, on le retire
        if (
            donnees.equipe.some(j => idJoueur(j) === id)
        ) {
            return sansJoueur(donnees, id);
        }

        const composition = {
            ...donnees.composition,
        };

        // Placer le joueur à son poste naturel s'il est libre
        if (
            POSTES_EQUIPE.includes(player.type) &&
            composition[player.type] === null
        ) {
            composition[player.type] = id;
        }

        // Sinon, le joueur reste sur le banc
        return {
            ...donnees,
            equipe: [...donnees.equipe, player],
            composition,
        };
    });
}

// Sauvegarder la composition du terrain
export function sauvegarderComposition(composition) {
    return modifierDonnees(donnees => ({
        ...donnees,
        composition,
    }));
}

// Sauvegarder le numéro de maillot d'un joueur
export function sauvegarderNumero(id, valeur) {
    id = String(id);

    return modifierDonnees(donnees => {
        if (
            !donnees.equipe.some(j => idJoueur(j) === id)
        ) {
            throw new Error(
                "Ce joueur ne fait plus partie de ton équipe."
            );
        }

        const numero = nettoyerNumero(valeur);
        const comparable = numeroComparable(numero);

        // Vérifier si un autre joueur possède ce numéro
        const doublon = donnees.equipe.find(
            j =>
                idJoueur(j) !== id &&
                comparable !== "" &&
                numeroComparable(
                    donnees.numeros[idJoueur(j)] ?? ""
                ) === comparable
        );

        if (doublon) {
            throw new Error(
                `Déjà attribué à ${doublon.name}`
            );
        }

        return {
            ...donnees,

            numeros: {
                ...donnees.numeros,
                [id]: numero,
            },
        };
    });
}

// Compter uniquement les joueurs présents sur le terrain
export function compterTitulaires(donnees) {
    return POSTES_EQUIPE.filter(
        poste => donnees.composition?.[poste] != null
    ).length;
}
