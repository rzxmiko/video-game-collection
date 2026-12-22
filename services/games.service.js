import {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame
} from '../repositories/games.repository.js';
import { httpError } from '../utils/httpError.js';
import { platforms, genres, normalizeChoice } from '../modules/validate.js';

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
    const {
        platform, genre, search,
        sort = 'title', order = 'asc',
        page = '1', limit = '10'
    } = query;

    for (const [key, value] of Object.entries(query)) {
        if (typeof value !== 'string') {
            throw httpError(400, `Invalid ${key}`);
        }
    }

    if (platform !== undefined && !normalizeChoice(platform, platforms)) {
        throw httpError(400, 'Invalid platform');
    }

    if (genre !== undefined && !normalizeChoice(genre, genres)) {
        throw httpError(400, 'Invalid genre');
    }

    if (!['title', 'releaseYear', 'rating'].includes(sort)) {
        throw httpError(400, 'Invalid sort field');
    }

    if (!['asc', 'desc'].includes(order)) {
        throw httpError(400, 'Invalid order');
    }

    const pageNumber = Number(page);
    const pageSize = Number(limit);

    if (!/^\d+$/.test(page) ||
        !Number.isSafeInteger(pageNumber) || pageNumber < 1) {
        throw httpError(400, 'Invalid page');
    }

    if (!/^\d+$/.test(limit) ||
        !Number.isSafeInteger(pageSize) || pageSize < 1) {
        throw httpError(400, 'Invalid limit');
    }

    let games = await getAllGames();

    // Filtering
    if (platform) {
        games = games.filter(game =>
            game.platform.toLowerCase() === platform.trim().toLowerCase()
        );
    }

    if (genre) {
        games = games.filter(game =>
            game.genre.toLowerCase() === genre.trim().toLowerCase()
        );
    }

    // Search
    if (search) {
        games = games.filter(game =>
            game.title.toLowerCase().includes(search.trim().toLowerCase())
        );
    }

    // Sorting
    games.sort((a, b) => {
        const result = sort === 'title'
            ? a.title.localeCompare(b.title)
            : a[sort] - b[sort];

        return order === 'asc' ? result : -result;
    });

    // Pagination
    const totalItems = games.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const start = (pageNumber - 1) * pageSize;

    return {
        data: games.slice(start, start + pageSize),
        pagination: {
            page: pageNumber,
            limit: pageSize,
            totalItems,
            totalPages
        }
    };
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

// All games without filters, used by statistics
export async function getAllRaw() {
    return getAllGames();
}
