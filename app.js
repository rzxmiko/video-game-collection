import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gamesRouter from './routes/games.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json());
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/games', gamesRouter);

export default app;