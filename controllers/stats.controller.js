import fs from "node:fs/promises";
import path from "node:path";

async function readAllGames(gamesService) {
  const candidates = [
    gamesService?.getAllRaw,
    gamesService?.getAll,
    gamesService?.findAll,
    gamesService?.getGames,
    gamesService?.listGames,
    gamesService?.readGames,
  ];

  const fn = candidates.find((item) => typeof item === "function");
  if (fn) {
    const result = await fn.call(gamesService, { limit: 100000, page: 1 });
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.games)) return result.games;
  }

  const dataPath = path.resolve("data", "games.json");
  try {
    const raw = await fs.readFile(dataPath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.games)) return parsed.games;
  } catch {
    // Если файла нет, падаем в понятную ошибку ниже
  }

  throw new Error("gamesService does not expose a method to read games");
}

export function createStatsController(gamesService) {
  return {
    async getStats(_req, res, next) {
      try {
        const games = await readAllGames(gamesService);
        const byPlatform = {};
        const byGenre = {};
        let ratingSum = 0;
        let ratingCount = 0;

        for (const game of games) {
          const platform = game?.platform || "Unknown";
          const genre = game?.genre || "Unknown";
          byPlatform[platform] = (byPlatform[platform] || 0) + 1;
          byGenre[genre] = (byGenre[genre] || 0) + 1;

          const rating = Number(game?.rating);
          if (!Number.isNaN(rating) && game?.rating !== null && game?.rating !== undefined) {
            ratingSum += rating;
            ratingCount += 1;
          }
        }

        res.json({
          total: games.length,
          averageRating: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(2)) : null,
          byPlatform,
          byGenre,
        });
      } catch (err) {
        next(err);
      }
    },
  };
}