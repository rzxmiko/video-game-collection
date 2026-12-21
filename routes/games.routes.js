// 1. Статистика ОБЯЗАТЕЛЬНО до /:id
router.get("/stats", statsController.getStats);
router.all("/stats", (_req, res, next) => {
  const err = new Error("Method Not Allowed");
  err.status = 405;
  next(err);
});

// 2. Далее CRUD-маршруты Участника 2 и query-логика Участника 3
router.post("/", validateGame, gamesController.create);
router.put("/:id", validateGame, gamesController.replace);
router.patch("/:id", validateGame, gamesController.update);
router.get("/:id", gamesController.getById);
router.delete("/:id", gamesController.remove);
import { Router } from 'express';
import * as gamesController from '../controllers/games.controller.js';

const router = Router();

// Routes only connect a method and a path to a controller: no logic here.
// Participant 4 adds validateGame before create / replace / update,
// the statistics route (it must stay ABOVE '/:id') and 405 for other methods.

router.route('/')
    .get(gamesController.getAll)
    .post(gamesController.create);

router.route('/:id')
    .get(gamesController.getOne)
    .put(gamesController.replace)
    .patch(gamesController.update)
    .delete(gamesController.remove);

export default router;
