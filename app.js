
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import gamesRouter from './routes/games.routes.js';
import externalRouter from './routes/external.routes.js';

import { logger } from './middlewares/logger.middleware.js';
import { notFound } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Log requests
app.use(logger);

// Parse JSON request bodies
app.use(express.json());

// Main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/games', gamesRouter);
app.use('/api/external', externalRouter);

// Handle errors and unknown routes
app.use(notFound);
app.use(errorHandler);

export default app;
