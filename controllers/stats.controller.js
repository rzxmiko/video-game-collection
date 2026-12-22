// The controller only sends the response, the service calculates the statistics
export function createStatsController(gamesService) {
  return {
    async getStats(req, res) {
      const stats = await gamesService.getStats();
      res.status(200).json(stats);
    },
  };
}
