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

    data.title = data.title.trim();
    data.platform = normalizeChoice(data.platform, platforms);
    data.genre = normalizeChoice(data.genre, genres);
    data.tags = data.tags.map(tag => tag.trim());

    const game = await create(data);

    sendJson(res, 201, game);
}
