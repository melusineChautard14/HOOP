
import AsyncStorage from "@react-native-async-storage/async-storage";

// Clé API Premium
const API_KEY = "REMPLACE_PAR_TA_CLE_PREMIUM";

const BASE_URL = `https://www.thesportsdb.com/api/v1/json/${API_KEY}`;

// Identifiant de la NBA dans TheSportsDB
const NBA_LEAGUE_ID = "4387";

// Cache de 24 heures
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const CACHE_PREFIX = "@HOOP/api/";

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

// Effectuer une requête avec un cache de 24 heures
async function request(endpoint) {
    const cacheKey = CACHE_PREFIX + endpoint;

    const cache = await AsyncStorage.getItem(cacheKey);
    const cachedData = cache ? JSON.parse(cache) : null;

    // Vérifier si les données sont encore en cache
    if (cachedData && Date.now() - cachedData.date < CACHE_DURATION) {
        return cachedData.data;
    }

    try {
        const response = await fetch(`${BASE_URL}/${endpoint}`);

        if (!response.ok) {
            throw new Error(`Erreur API : ${response.status}`);
        }

        const data = await response.json();

        // Sauvegarder les données
        await AsyncStorage.setItem(
            cacheKey,
            JSON.stringify({
                date: Date.now(),
                data: data,
            })
        );

        return data;

    } catch (error) {
        // Utiliser les anciennes données si l'API ne répond pas
        if (cachedData) {
            return cachedData.data;
        }

        throw error;
    }
}

// Récupérer toutes les équipes NBA
async function getNBATeams() {
    const data = await request(
        `search_all_teams.php?l=${NBA_LEAGUE_ID}`
    );

    return data.teams || [];
}

// Récupérer les joueurs des 30 équipes NBA
export async function getPlayers() {
    const teams = await getNBATeams();
    let joueurs = [];

    for (const team of teams) {

        const data = await request(
            `lookup_all_players.php?id=${team.idTeam}`
        );

        const joueursEquipe = data.player || [];

        for (const player of joueursEquipe) {
            if (player.strSport === "Basketball") {
                joueurs.push(formatPlayer(player));
            }
        }
    }

    // Supprimer les éventuels doublons
    joueurs = joueurs.filter((player, index, liste) =>
        liste.findIndex((p) => p.id === player.id) === index
    );

    return joueurs;
}

// Récupérer les informations d'un joueur
export async function getPlayer(playerId) {
    const data = await request(
        `lookupplayer.php?id=${playerId}`
    );

    const player = data.players?.[0] || data.player?.[0];

    return player ? formatPlayer(player) : null;
}

// Récupérer les statistiques d'un joueur
export async function getPlayerStats(playerId) {
    const data = await request(
        `lookupplayerstats.php?id=${playerId}`
    );

    return data.playerstats || [];
}
