import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gamesRouter from './routes/games.routes.js';
import { logger } from './middlewares/logger.middleware.js';
import { notFound } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(logger); // logs every request
app.use(express.json());
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/games', gamesRouter);

app.use(notFound); // unknown address: 404
app.use(errorHandler); // all errors, always last

export default app;