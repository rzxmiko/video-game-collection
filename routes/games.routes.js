import { Router } from 'express';
import * as defaultGamesController from '../controllers/games.controller.js';
import * as defaultGamesService from '../services/games.service.js';
import { validateGame } from '../middlewares/validateGame.middleware.js';
import { createStatsController } from '../controllers/stats.controller.js';

// Известный адрес, но неподдерживаемый метод: 405 и список разрешённых методов
function methodNotAllowed(allowed) {
  return (_req, res, next) => {
    res.set('Allow', allowed);
    const err = new Error('Method Not Allowed');
    err.status = 405;
    next(err);
  };
}

export function createGamesRouter(
  gamesController = defaultGamesController,
  gamesService = defaultGamesService
) {
  const router = Router();
  const statsController = createStatsController(gamesService);

  const getAllHandler = gamesController.getAll;
  const getOneHandler = gamesController.getOne ?? gamesController.getById;
  const createHandler = gamesController.create;
  const replaceHandler = gamesController.replace;
  const updateHandler = gamesController.update;
  const removeHandler = gamesController.remove ?? gamesController.delete;

  // 1. Статистика строго ДО /:id
  router.get('/stats', statsController.getStats);
  router.all('/stats', (_req, res, next) => {
    const err = new Error('Method Not Allowed');
    err.status = 405;
    next(err);
  });

  // 2. Коллекция и CRUD
  router.route('/')
    .get(getAllHandler)
    .post(validateGame, createHandler)
    .all(methodNotAllowed('GET, POST'));

  router.route('/:id')
    .get(getOneHandler)
    .put(validateGame, replaceHandler)
    .patch(validateGame, updateHandler)
    .delete(removeHandler)
    .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

  return router;
}

const router = createGamesRouter();
export default router;