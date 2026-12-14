import {
    readJsonBody,
    validateItem,
    normalizeChoice,
    platforms,
    genres
} from './validate.js';

import { create } from './storage.js';
import { sendJson, sendError } from './errors.js';

export async function handlePost(req, res) {
    const data = await readJsonBody(req);
    const error = validateItem(data);

    if (error) {
        return sendError(res, 400, error);
    }

    const payload = {
        title: data.title.trim(),
        platform: normalizeChoice(data.platform, platforms),
        genre: normalizeChoice(data.genre, genres),
        releaseYear: data.releaseYear,
        rating: data.rating,
        completed: data.completed,
        tags: data.tags.map(tag => tag.trim())
    };

    const game = await create(payload);

    sendJson(res, 201, game);
}