console.log('CURRENT APP.JS IS RUNNING'); 
console.log('External router connected'); 

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import gamesRouter from './routes/games.routes.js';
import externalRouter from './routes/external.routes.js';

import { logger } from './middlewares/logger.middleware.js';
import { notFound } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';

import genresRouter from './routes/genres.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Middleware
app.use(logger);
app.use(express.json());

// Main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/games', gamesRouter);
app.use('/api/external', externalRouter);
app.use('/api/genres', genresRouter);

console.log('External API route connected');

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
