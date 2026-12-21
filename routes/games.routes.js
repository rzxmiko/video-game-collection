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