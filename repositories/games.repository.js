import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'games.json');

export async function getAllGames() {
    const data = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
}

export async function saveGames(games) {
    await writeFile(
        DATA_FILE,
        JSON.stringify(games, null, 2),
        'utf-8'
    );
}