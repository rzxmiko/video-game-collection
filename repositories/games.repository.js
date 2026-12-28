import { pool } from '../config/db.js';

// One SELECT for every query, so all functions return games in the same format.
// JOIN adds the genre name; AS turns snake_case columns into camelCase for JavaScript.
const GAME_SELECT = `
    SELECT g.id,
           g.title,
           g.platform,
           g.genre_id     AS "genreId",
           gr.name        AS genre,
           g.release_year AS "releaseYear",
           g.rating,
           g.completed,
           g.tags
    FROM games g
    JOIN genres gr ON gr.id = g.genre_id`;

// Field in JavaScript → column in the table.
// Only these columns can be changed, so a client can never choose a column name.
const COLUMNS = {
    title: 'title',
    platform: 'platform',
    genreId: 'genre_id',
    releaseYear: 'release_year',
    rating: 'rating',
    completed: 'completed',
    tags: 'tags'
};

// All games with genre names.
// Participant 3 (Zhamila) adds filter and search here with WHERE.
export async function getAllGames({ platform, genre, search } = {}) {
    const conditions = [];
    const values = [];

    if (platform) {
        values.push(platform.trim());
        conditions.push(`LOWER(g.platform) = LOWER($${values.length})`);
    }

    if (genre) {
        values.push(genre.trim());
        conditions.push(`LOWER(gr.name) = LOWER($${values.length})`);
    }

    if (search) {
        values.push(search.trim());
        conditions.push(`STRPOS(LOWER(g.title), LOWER($${values.length})) > 0`);
    }

    const where = conditions.length
        ? ` WHERE ${conditions.join(' AND ')}`
        : '';

    const { rows } = await pool.query(
        `${GAME_SELECT}${where} ORDER BY g.id`,
        values
    );

    return rows;
}

// One game or null
export async function getGameById(id) {
    const { rows } = await pool.query(`${GAME_SELECT} WHERE g.id = $1`, [id]);
    return rows[0] ?? null;
}

// INSERT ... RETURNING gives the new id; then the game is read with its genre name
export async function createGame(game) {
    const { rows } = await pool.query(
        `INSERT INTO games (title, platform, genre_id, release_year, rating, completed, tags)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
            game.title,
            game.platform,
            game.genreId,
            game.releaseYear,
            game.rating,
            game.completed,
            game.tags
        ]
    );

    return getGameById(rows[0].id);
}

// PUT and PATCH: only the fields that were sent are updated.
// Returns the updated game or null if there is no game with this id.
export async function updateGame(id, fields) {
    const sets = [];
    const values = [];

    for (const [field, column] of Object.entries(COLUMNS)) {
        if (fields[field] !== undefined) {
            values.push(fields[field]);
            sets.push(`${column} = $${values.length}`);
        }
    }

    // Nothing to change: just return the current game
    if (sets.length === 0) {
        return getGameById(id);
    }

    values.push(id);
    const { rowCount } = await pool.query(
        `UPDATE games SET ${sets.join(', ')} WHERE id = $${values.length}`,
        values
    );

    return rowCount > 0 ? getGameById(id) : null;
}

// true if a game was deleted, false if there was no such id
export async function deleteGame(id) {
    const { rowCount } = await pool.query('DELETE FROM games WHERE id = $1', [id]);
    return rowCount > 0;
}
