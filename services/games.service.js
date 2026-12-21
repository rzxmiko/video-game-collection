import {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame
} from '../repositories/games.repository.js';
import { httpError } from '../utils/httpError.js';

const FIELDS = ['title', 'platform', 'genre', 'releaseYear', 'rating', 'completed', 'tags'];

function pickFields(data) {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        throw httpError(400, 'Request body must be a JSON object');
    }

    const result = {};

    for (const field of FIELDS) {
        if (data[field] !== undefined) {
            result[field] = data[field];
        }
    }

    return result;
}

export async function listGames(query = {}) {
    let games = await getAllGames();

    // Filters from Assignment 1: ?platform=PC and ?genre=RPG
    if (query.platform) {
        const platform = String(query.platform).toLowerCase();
        games = games.filter(game => game.platform.toLowerCase() === platform);
    }

    if (query.genre) {
        const genre = String(query.genre).toLowerCase();
        games = games.filter(game => game.genre.toLowerCase() === genre);
    }

    return games;
}

export async function findGame(id) {
    const game = await getGameById(id);

    if (!game) {
        throw httpError(404, `Game with ID ${id} does not exist`);
    }

    return game;
}

// POST /api/games
export async function addGame(data) {
    return createGame(pickFields(data));
}

export async function replaceGame(id, data) {
    await findGame(id);

    const fields = pickFields(data);

    const fullRecord = {};
    for (const field of FIELDS) {
        fullRecord[field] = fields[field];
    }

    return updateGame(id, fullRecord);
}

// PATCH /api/games/:id: only the sent fields change
export async function patchGame(id, data) {
    await findGame(id);

    return updateGame(id, pickFields(data));
}

// DELETE /api/games/:id
export async function removeGame(id) {
    const deleted = await deleteGame(id);

    if (!deleted) {
        throw httpError(404, `Game with ID ${id} does not exist`);
    }
}