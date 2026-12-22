import { Router } from "express";
import { validateGame } from "../middlewares/validateGame.middleware.js";
import { createStatsController } from "../controllers/stats.controller.js";

export function createGamesRouter(gamesController, gamesService) {
  const router = Router();
  const statsController = createStatsController(gamesService);

  const getByIdHandler =
    gamesController.getById ||
    gamesController.getOne ||
    gamesController.getGameById;

  // 1. Статистика строго ДО /:id
  router.get("/stats", statsController.getStats);
  router.all("/stats", (_req, res, next) => {
    const err = new Error("Method Not Allowed");
    err.status = 405;
    next(err);
  });

  // 2. Список / создание / обновление / удаление
  router.get("/", gamesController.getAll);
  router.post("/", validateGame, gamesController.create);
  router.put("/:id", validateGame, gamesController.replace || gamesController.update);
  router.patch("/:id", validateGame, gamesController.update);
  router.get("/:id", getByIdHandler);
  router.delete("/:id", gamesController.remove || gamesController.delete);

  return router;
}