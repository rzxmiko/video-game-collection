import { readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'games.json');

export async function getAllGames() {
    const data = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
}

export async function getGameById(id) {
    const games = await getAllGames();
    return games.find(game => game.id === id) || null;
}

export async function createGame(game) {
    const games = await getAllGames();

    const newGame = {
        ...game,
        id: randomUUID()
    };

    games.push(newGame);
    await saveGames(games);

    return newGame;
}

export async function updateGame(id, updatedData) {
    const games = await getAllGames();

    const index = games.findIndex(game => game.id === id);

    if (index === -1) {
        return null;
    }

    games[index] = {
        ...games[index],
        ...updatedData,
        id
    };

    await saveGames(games);

    return games[index];
}

export async function deleteGame(id) {
    const games = await getAllGames();

    const index = games.findIndex(game => game.id === id);

    if (index === -1) {
        return null;
    }

    const deletedGame = games[index];

    games.splice(index, 1);
    await saveGames(games);

    return deletedGame;
}

export async function saveGames(games) {
    await writeFile(
        DATA_FILE,
        JSON.stringify(games, null, 2),
        'utf-8'
    );
}
