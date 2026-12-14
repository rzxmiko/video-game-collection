import { getAll, getById } from './storage.js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const publicPath = path.join(process.cwd(), 'public');

// Send JSON response
function sendJSON(res, status, data) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

// Send HTML response
function sendHTML(res, status, html) {
    res.writeHead(status, {
        'Content-Type': 'text/html; charset=utf-8'
    });

    res.end(html);
}

// Serve static files
async function serveStatic(res, fileName, contentType) {
    const filePath = path.join(publicPath, fileName);

    try {
        const content = await readFile(filePath);

        res.writeHead(200, {
            'Content-Type': contentType
        });

        res.end(content);
    } catch (error) {
        if (error.code === 'ENOENT') {
            sendHTML(res, 404, '<h1>404 - Page Not Found</h1>');
            return;
        }
        throw error;
    }
}

// Main router
export async function handleRequest(req, res, handlePost) {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = url.pathname;
    const method = req.method || 'GET';

    // GET /
    if (pathname === '/') {
        if (method !== 'GET') {
            res.writeHead(405, { 'Allow': 'GET' });
            return res.end();
        }

        await serveStatic(
            res,
            'index.html',
            'text/html; charset=utf-8'
        );
        return;
    }

    // GET /style.css
    if (pathname === '/style.css') {
        if (method !== 'GET') {
            res.writeHead(405, { 'Allow': 'GET' });
            return res.end();
        }

        await serveStatic(
            res,
            'style.css',
            'text/css; charset=utf-8'
        );
        return;
    }

    // GET /app.js
    if (pathname === '/app.js') {
        if (method !== 'GET') {
            res.writeHead(405, { 'Allow': 'GET' });
            return res.end();
        }

        await serveStatic(
            res,
            'app.js',
            'text/javascript; charset=utf-8'
        );
        return;
    }

    // API: /api/games
    if (pathname === '/api/games') {
        // POST /api/games
        if (method === 'POST') {
            await handlePost(req, res);
            return;
        }

        if (method !== 'GET') {
            res.writeHead(405, {
                'Content-Type': 'application/json; charset=utf-8',
                'Allow': 'GET, POST'
            });

            return res.end(JSON.stringify({
                error: 'Method Not Allowed'
            }));
        }

        // Get all games
        let games = await getAll();

        // Filters: ?platform=... (required) and ?genre=... (extra)
        const platform = url.searchParams.get('platform');
        const genre = url.searchParams.get('genre');

        if (platform && platform.trim() !== '') {
            const target = platform.trim().toLowerCase();
            games = games.filter(game => {
                if (Array.isArray(game.platform)) {
                    return game.platform.some(p => String(p).toLowerCase() === target);
                }
                return String(game.platform).toLowerCase() === target;
            });
        }

        if (genre && genre.trim() !== '') {
            const target = genre.trim().toLowerCase();
            games = games.filter(game =>
                String(game.genre).toLowerCase() === target
            );
        }

        sendJSON(res, 200, games);
        return;
    }

    // GET /api/games/:id
    if (pathname.startsWith('/api/games/')) {
        if (method !== 'GET') {
            res.writeHead(405, {
                'Content-Type': 'application/json; charset=utf-8',
                'Allow': 'GET'
            });

            return res.end(JSON.stringify({
                error: 'Method Not Allowed'
            }));
        }

        const id = decodeURIComponent(
            pathname.slice('/api/games/'.length)
        );

        // Only one ID is allowed
        if (!id || id.includes('/')) {
            sendJSON(res, 404, {
                error: 'Game not found'
            });
            return;
        }

        const game = await getById(id);

        if (!game) {
            sendJSON(res, 404, {
                error: `Game with id ${id} not found`
            });
            return;
        }

        sendJSON(res, 200, game);
        return;
    }

    // Unknown API route
    if (pathname.startsWith('/api/')) {
        sendJSON(res, 404, {
            error: 'API route not found'
        });
        return;
    }

    // Unknown page
    sendHTML(res, 404, '<h1>404 - Page Not Found</h1>');
}