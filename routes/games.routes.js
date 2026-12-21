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
