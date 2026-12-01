// services/api.js

const BASE_URL = "URL_DE_L_API";

// Récupérer la liste des joueurs
export async function getPlayers() {
  try {
    const response = await fetch(`${BASE_URL}/...`);

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des joueurs");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Erreur getPlayers :", error);
    return [];
  }
}

// Récupérer les informations d'un joueur
export async function getPlayer(playerId) {
  try {
    const response = await fetch(`${BASE_URL}/.../${playerId}`);

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération du joueur");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Erreur getPlayer :", error);
    return null;
  }
}

// Récupérer les statistiques d'un joueur
export async function getPlayerStats(playerId) {
  try {
    const response = await fetch(`${BASE_URL}/.../${playerId}`);

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des statistiques");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Erreur getPlayerStats :", error);
    return null;
  }
}