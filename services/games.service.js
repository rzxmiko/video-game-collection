import {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame
} from '../repositories/games.repository.js';
import { httpError } from '../utils/httpError.js';
import { platforms, genres, normalizeChoice } from '../utils/gameOptions.js';

// genreId is the id from the genres table (the form sends it from the dropdown)
const FIELDS = ['title', 'platform', 'genreId', 'releaseYear', 'rating', 'completed', 'tags'];

// IDs in PostgreSQL are positive integers. "abc", "1.5" or "-1" is a client error: 400.
// 2147483647 is the largest INTEGER in PostgreSQL.
function parseId(id) {
    const number = Number(id);

    if (!/^\d+$/.test(id) || number < 1 || number > 2147483647) {
        throw httpError(400, `Invalid ID: ${id}. ID must be a positive integer`);
    }

    return number;
}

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

// Business rule: the same game on the same platform can be added only once.
// ownId is the game being edited, so it is not compared with itself.
async function checkDuplicate(title, platform, ownId = null) {
    const normalize = text => text.trim().toLowerCase();
    const games = await getAllGames();

    const duplicate = games.find(game =>
        game.id !== ownId &&
        normalize(game.title) === normalize(title) &&
        normalize(game.platform) === normalize(platform)
    );

    if (duplicate) {
        throw httpError(409, `Game "${title.trim()}" for ${platform.trim()} already exists`);
    }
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

// GET /api/games/:id
export async function findGame(id) {
    const game = await getGameById(parseId(id));

    if (!game) {
        throw httpError(404, `Game with ID ${id} does not exist`);
    }

    return game;
}

// POST /api/games
export async function addGame(data) {
    const fields = pickFields(data);
    await checkDuplicate(fields.title, fields.platform);

    return createGame(fields);
}

// PUT /api/games/:id: the whole record is replaced
export async function replaceGame(id, data) {
    const gameId = parseId(id);
    await findGame(gameId);

    const fields = pickFields(data);
    await checkDuplicate(fields.title, fields.platform, gameId);

    const fullRecord = {};
    for (const field of FIELDS) {
        fullRecord[field] = fields[field];
    }

    return updateGame(gameId, fullRecord);
}

// PATCH /api/games/:id: only the sent fields change
export async function patchGame(id, data) {
    const gameId = parseId(id);
    const game = await findGame(gameId);

    const fields = pickFields(data);
    const result = { ...game, ...fields };
    await checkDuplicate(result.title, result.platform, gameId);

    return updateGame(gameId, fields);
}

// DELETE /api/games/:id
export async function removeGame(id) {
    const deleted = await deleteGame(parseId(id));

    if (!deleted) {
        throw httpError(404, `Game with ID ${id} does not exist`);
    }
}

// GET /api/games/stats
export async function getStats() {
    const games = await getAllGames();

    const byPlatform = {};
    const byGenre = {};
    let ratingSum = 0;

    for (const game of games) {
        byPlatform[game.platform] = (byPlatform[game.platform] || 0) + 1;
        byGenre[game.genre] = (byGenre[game.genre] || 0) + 1;
        ratingSum += game.rating;
    }

    return {
        total: games.length,
        // No games: there is nothing to average
        averageRating: games.length > 0
            ? Number((ratingSum / games.length).toFixed(2))
            : null,
        byPlatform,
        byGenre
    };
}
