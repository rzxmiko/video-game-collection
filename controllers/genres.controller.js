import { listGenres } from '../services/genres.service.js';

export async function getGenres(req, res, next) {
    try {
        res.status(200).json(await listGenres());
    } catch (error) {
        next(error);
    }
}