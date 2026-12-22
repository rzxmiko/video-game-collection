import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { platforms, genres, normalizeChoice } from '../modules/validate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.resolve(__dirname, '../data/games.json');

const FIELDS = ['title', 'platform', 'genre', 'releaseYear', 'rating', 'completed', 'tags'];

function httpError(status, message, details = []) {
  const err = new Error(message);
  err.status = status;
  err.details = details;
  return err;
}

async function readGamesFile() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.games)) return parsed.games;
    if (Array.isArray(parsed?.items)) return parsed.items;
    return [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeGamesFile(games) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(games, null, 2), 'utf8');
}

function normalizeGameInput(data, { partial = false } = {}) {
  const result = {};

  for (const field of FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(data, field)) continue;
    const value = data[field];

    if (field === 'platform') {
      const normalized = normalizeChoice(value, platforms);
      if (!normalized) throw httpError(400, 'Invalid platform');
      result.platform = normalized;
    } else if (field === 'genre') {
      const normalized = normalizeChoice(value, genres);
      if (!normalized) throw httpError(400, 'Invalid genre');
      result.genre = normalized;
    } else if (field === 'title') {
      result.title = String(value).trim();
    } else if (field === 'releaseYear') {
      result.releaseYear = Number(value);
    } else if (field === 'rating') {
      result.rating = Number(value);
    } else if (field === 'completed') {
      result.completed = Boolean(value);
    } else if (field === 'tags') {
      result.tags = Array.isArray(value)
        ? value.map((t) => String(t).trim()).filter(Boolean)
        : [];
    }
  }

  if (!partial) {
    if (result.completed === undefined) result.completed = false;
    if (result.tags === undefined) result.tags = [];
  }

  return result;
}

export async function getAllGames(query = {}) {
  const {
    platform,
    genre,
    search,
    sortBy = 'title',
    order = 'asc',
    page = 1,
    limit = 10,
  } = query;

  if (platform !== undefined && platform !== '' && !normalizeChoice(platform, platforms)) {
    throw httpError(400, 'Invalid platform');
  }
  if (genre !== undefined && genre !== '' && !normalizeChoice(genre, genres)) {
    throw httpError(400, 'Invalid genre');
  }

  let items = await readGamesFile();

  if (platform) {
    const target = normalizeChoice(platform, platforms)?.toLowerCase() ?? String(platform).trim().toLowerCase();
    items = items.filter((g) => String(g.platform ?? '').toLowerCase() === target);
  }

  if (genre) {
    const target = normalizeChoice(genre, genres)?.toLowerCase() ?? String(genre).trim().toLowerCase();
    items = items.filter((g) => String(g.genre ?? '').toLowerCase() === target);
  }

  if (search && String(search).trim() !== '') {
    const q = String(search).trim().toLowerCase();
    items = items.filter((g) =>
      [g.title, g.platform, g.genre, ...(Array.isArray(g.tags) ? g.tags : [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }

  const dir = String(order).toLowerCase() === 'desc' ? -1 : 1;
  items.sort((a, b) => {
    const av = a?.[sortBy];
    const bv = b?.[sortBy];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  const safeLimit = Math.max(1, Number(limit) || 10);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * safeLimit;
  const pagedItems = items.slice(start, start + safeLimit);

  return {
    items: pagedItems,
    games: pagedItems,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    },
    totalPages,
  };
}

// Все игры без фильтров, нужны для статистики
export async function getAllRaw() {
  return readGamesFile();
}

export async function getGameById(id) {
  const games = await readGamesFile();
  const game = games.find((g) => String(g.id) === String(id));
  if (!game) throw httpError(404, 'Game not found');
  return game;
}

export async function createGame(data) {
  const games = await readGamesFile();
  const normalized = normalizeGameInput(data, { partial: false });
  const newGame = {
    id: crypto.randomUUID(),
    ...normalized,
  };
  games.push(newGame);
  await writeGamesFile(games);
  return newGame;
}

export async function replaceGame(id, data) {
  const games = await readGamesFile();
  const idx = games.findIndex((g) => String(g.id) === String(id));
  if (idx === -1) throw httpError(404, 'Game not found');

  const normalized = normalizeGameInput(data, { partial: false });
  const updated = { id: games[idx].id, ...normalized };
  games[idx] = updated;
  await writeGamesFile(games);
  return updated;
}

export async function updateGame(id, data) {
  const games = await readGamesFile();
  const idx = games.findIndex((g) => String(g.id) === String(id));
  if (idx === -1) throw httpError(404, 'Game not found');

  const normalized = normalizeGameInput(data, { partial: true });
  const updated = { ...games[idx], ...normalized, id: games[idx].id };
  games[idx] = updated;
  await writeGamesFile(games);
  return updated;
}

export async function deleteGame(id) {
  const games = await readGamesFile();
  const idx = games.findIndex((g) => String(g.id) === String(id));
  if (idx === -1) throw httpError(404, 'Game not found');

  const [removed] = games.splice(idx, 1);
  await writeGamesFile(games);
  return removed;
}