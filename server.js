
import http from 'node:http';
import { handleRequest } from './modules/router.js';
import { handlePost } from './modules/validate.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    try {
        await handleRequest(req, res, handlePost);
    } catch (error) {
        console.error('Server error:', error);

        if (res.headersSent) {
            res.end();
            return;
        }

        const status = error.status === 400 ? 400 : 500;

        res.writeHead(status, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
            error: status === 400
                ? error.message
                : 'Internal Server Error'
        }));
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
