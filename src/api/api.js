import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://www.thesportsdb.com/api/v1/json/123";

// Durée de conservation du cache : 24 heures
const CACHE_DURATION = 24 * 60 * 60 * 1000;

const CACHE_PREFIX = "@HOOP/api/";

// Joueurs que l'on souhaite récupérer
const PLAYER_NAMES = [
    "LeBron James",
    "Stephen Curry",
    "Victor Wembanyama",
    "Nikola Jokic",
    "Luka Doncic",
    "Giannis Antetokounmpo",
    "Kevin Durant",
    "Jayson Tatum",
    "Anthony Edwards",
    "Shai Gilgeous-Alexander",
];

// Traduction des postes
const POSITIONS = {
    "Small Forward": "Ailier",
    "Point Guard": "Meneur",
    "Center": "Pivot",
    "Centre": "Pivot",
    "Power Forward": "Ailier fort",
    "Shooting Guard": "Arrière",
};

// Transformer les données de l'API
function formatPlayer(player) {
    return {
        id: String(player.idPlayer),
        name: player.strPlayer,
        type: POSITIONS[player.strPosition]
            || player.strPosition
            || "Inconnu",
        image: player.strCutout || player.strThumb || null,
        team: player.strTeam,
        nationality: player.strNationality,
        birthDate: player.dateBorn,
        height: player.strHeight,
        weight: player.strWeight,
        description: player.strDescriptionFR
            || player.strDescriptionEN,
    };
}

// Fonction commune pour effectuer les requêtes
async function request(endpoint) {
    const cacheKey = CACHE_PREFIX + endpoint;

    // Récupérer les données sauvegardées
    const cache = await AsyncStorage.getItem(cacheKey);

    const cachedData = cache ? JSON.parse(cache) : null;

    // Vérifier si le cache est encore valide
    if (cachedData) {
        const age = Date.now() - cachedData.date;

        if (age < CACHE_DURATION) {
            return cachedData.data;
        }
    }

    // Effectuer une requête vers TheSportsDB
    const response = await fetch(`${BASE_URL}/${endpoint}`);

    // Limite de requêtes atteinte
    if (response.status === 429) {

        // Utiliser les anciennes données si disponibles
        if (cachedData) {
            return cachedData.data;
        }

        throw new Error(
            "Trop de requêtes. Réessaie plus tard."
        );
    }

    // Vérifier les autres erreurs
    if (!response.ok) {
        throw new Error(`Erreur API : ${response.status}`);
    }

    const data = await response.json();

    // Sauvegarder les données dans le cache
    await AsyncStorage.setItem(
        cacheKey,
        JSON.stringify({
            date: Date.now(),
            data: data,
        })
    );

    return data;
}

// Récupérer la liste des joueurs
export async function getPlayers() {
    const joueurs = [];

    for (const name of PLAYER_NAMES) {

        const data = await request(
            `searchplayers.php?p=${encodeURIComponent(name)}`
        );

        const player = data.player?.find(
            (p) => p.strSport === "Basketball"
        );

        if (player) {
            joueurs.push(formatPlayer(player));
        }
    }

    return joueurs;
}

// Récupérer les informations d'un joueur
export async function getPlayer(playerId) {

    const data = await request(
        `lookupplayer.php?id=${encodeURIComponent(playerId)}`
    );

    const player = data.players?.[0] || data.player?.[0];

    return player ? formatPlayer(player) : null;
}

// Récupérer les statistiques d'un joueur
export async function getPlayerStats(playerId) {

    const data = await request(
        `lookupplayerstats.php?id=${encodeURIComponent(playerId)}`
    );

    return data.playerstats || [];
}