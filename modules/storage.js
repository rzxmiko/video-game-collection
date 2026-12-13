import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'games.json');

async function readData() {
  try {
    const text = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await mkdir(path.dirname(DATA_FILE), { recursive: true });
      await writeFile(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    throw error;
  }
}

async function writeData(items) {
  await writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export async function getAll() {
  return readData();
}

export async function getById(id) {
  const items = await readData();
  return items.find((item) => item.id === id) ?? null;
}

export async function create(data) {
  const items = await readData();
  const newItem = { ...data, id: randomUUID() };
  items.push(newItem);
  await writeData(items);
  return newItem;
}