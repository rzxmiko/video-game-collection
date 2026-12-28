
import { searchExternalGames } from '../services/external.service.js';

export async function getExternal(req, res) {
    const { query } = req.query;

    if (typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({
            error: 'Bad Request',
            message: 'Please provide a game title.'
        });
    }

    const results = await searchExternalGames(query);

    res.status(200).json({
        data: results
    });
}
