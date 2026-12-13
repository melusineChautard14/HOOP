import AsyncStorage from "@react-native-async-storage/async-storage";

// Clé API Premium
const API_KEY = "3693869748";

const BASE_URL = `https://www.thesportsdb.com/api/v1/json/${API_KEY}`;

const NBA_LEAGUE_NAME = "NBA";

// Cache de 24 heures
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const CACHE_PREFIX = "@HOOP/api_v2/";

// Traduction des postes
const POSITIONS = {
    "Small Forward": "Ailier",
    "Point Guard": "Meneur",
    "Guard": "Meneur",
    "Forward": "Ailier",
    "Center": "Pivot",
    "Centre": "Pivot",
    "Power Forward": "Ailier fort",
    "Shooting Guard": "Arrière",
};

// Transformer les données d'un joueur
function formatPlayer(player) {
    return {
        id: String(player.idPlayer),
        name: player.strPlayer,
        type: POSITIONS[player.strPosition] || player.strPosition || "Inconnu",
        image: player.strCutout || player.strThumb || null,
        team: player.strTeam,
        nationality: player.strNationality,
        birthDate: player.dateBorn,
        height: player.strHeight,
        weight: player.strWeight,
        description: player.strDescriptionFR || player.strDescriptionEN,
    };
}

// Effectuer une requête avec un cache
async function request(endpoint) {
    const cacheKey = CACHE_PREFIX + endpoint;

    let cachedData = null;

    try {
        const cache = await AsyncStorage.getItem(cacheKey);
        cachedData = cache ? JSON.parse(cache) : null;
    } catch (error) {
        console.log("Erreur lecture cache :", error);
    }

    if (cachedData && Date.now() - cachedData.date < CACHE_DURATION) {
        console.log("Données récupérées depuis le cache :", endpoint);
        return cachedData.data;
    }

    try {
        const response = await fetch(`${BASE_URL}/${endpoint}`);

        if (!response.ok) {
            throw new Error(`Erreur API : ${response.status}`);
        }

        const data = await response.json();

        console.log("Réponse API :", endpoint, data);

        await AsyncStorage.setItem(
            cacheKey,
            JSON.stringify({
                date: Date.now(),
                data: data,
            })
        );

        return data;

    } catch (error) {
        console.log("Erreur requête API :", endpoint, error);

        if (cachedData) {
            return cachedData.data;
        }

        throw error;
    }
}

// Récupérer les équipes NBA
async function getNBATeams() {
    const data = await request(
        `search_all_teams.php?l=${NBA_LEAGUE_NAME}`
    );

    console.log("ÉQUIPES RÉCUPÉRÉES :", data.teams);

    return data.teams || [];
}

// Récupérer les joueurs des équipes NBA
export async function getPlayers() {
    const teams = await getNBATeams();

    console.log("NOMBRE D'ÉQUIPES :", teams.length);

    let joueurs = [];

    for (const team of teams) {
        const data = await request(
            `lookup_all_players.php?id=${team.idTeam}`
        );

        const joueursEquipe = data.player || [];

        console.log(
            "ÉQUIPE :",
            team.strTeam,
            "| JOUEURS :",
            joueursEquipe.length
        );

        for (const player of joueursEquipe) {
            if (player.strSport === "Basketball") {
                joueurs.push(formatPlayer(player));
            }
        }
    }

    // Supprimer les doublons
    joueurs = joueurs.filter((player, index, liste) =>
        liste.findIndex((p) => p.id === player.id) === index
    );

    console.log("TOTAL JOUEURS :", joueurs.length);

    return joueurs;
}

// Récupérer les informations d'un joueur
export async function getPlayer(playerId) {
    const data = await request(`lookupplayer.php?id=${playerId}`);

    const player = data.players?.[0] || data.player?.[0];

    return player ? formatPlayer(player) : null;
}

// Récupérer les statistiques d'un joueur
export async function getPlayerStats(playerId) {
    const data = await request(`lookupplayerstats.php?id=${playerId}`);

    return data.playerstats || [];
}