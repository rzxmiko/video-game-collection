export function createStatsController(gamesService) {
  return {
    async getStats(req, res, next) {
      try {
        const games = await gamesService.getAllRaw();
        const total = games.length;

        const byPlatform = {};
        const byGenre = {};
        let ratingSum = 0;
        let ratingCount = 0;

        for (const game of games) {
          const platform = game.platform || "Unknown";
          const genre = game.genre || "Unknown";
          byPlatform[platform] = (byPlatform[platform] || 0) + 1;
          byGenre[genre] = (byGenre[genre] || 0) + 1;

          if (typeof game.rating === "number" && !Number.isNaN(game.rating)) {
            ratingSum += game.rating;
            ratingCount += 1;
          }
        }

        res.json({
          total,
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