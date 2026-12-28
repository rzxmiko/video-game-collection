import { getAllGenres } from '../repositories/genres.repository.js';

export async function listGenres() {
    return getAllGenres();
}