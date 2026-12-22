import express from "express";
import path from "node:path";
import { logger } from "./middlewares/logger.middleware.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import gamesRouter from "./routes/games.routes.js"; // или { createGamesRouter } под ваш текущий файл

const app = express();

app.use(logger);
app.use(express.json());
app.use(express.static(path.resolve("public")));

app.use("/api/games", gamesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;