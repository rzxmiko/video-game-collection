import * as gamesService from '../services/games.service.js';

// Controllers only read the request, call the service and send the response.
// Express 5 passes errors from async functions to the errorHandler by itself.

// GET /api/games
export async function getAll(req, res) {
    const games = await gamesService.listGames(req.query);
    res.status(200).json(games);
}

// GET /api/games/:id
export async function getOne(req, res) {
    const game = await gamesService.findGame(req.params.id);
    res.status(200).json(game);
}

// POST /api/games
export async function create(req, res) {
    const game = await gamesService.addGame(req.body);
    res.status(201).json(game);
}

// PUT /api/games/:id
export async function replace(req, res) {
    const game = await gamesService.replaceGame(req.params.id, req.body);
    res.status(200).json(game);
}

// PATCH /api/games/:id
export async function update(req, res) {
    const game = await gamesService.patchGame(req.params.id, req.body);
    res.status(200).json(game);
}

// DELETE /api/games/:id
export async function remove(req, res) {
    await gamesService.removeGame(req.params.id);
    res.status(204).end();
}
