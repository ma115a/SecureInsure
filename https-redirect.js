// Plain-HTTP listener whose only job is to send clients to the HTTPS site.
// Shared by the Vite dev server (vite.config.js) and the production server (server.js).
import http from 'node:http';

/**
 * @param {{ httpPort: number, httpsPort: number, host?: string, log?: (msg: string) => void }} options
 * @returns {http.Server}
 */
export function startHttpRedirect({ httpPort, httpsPort, host, log = console.log }) {
    const server = http.createServer((req, res) => {
        // Use only the hostname from the Host header (drop the port, reject anything odd)
        const rawHost = (req.headers.host || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
        const hostname = /^[a-z0-9.-]+$/i.test(rawHost) || /^[0-9a-f:]+$/i.test(rawHost) ? rawHost : 'localhost';
        const hostPart = hostname.includes(':') ? `[${hostname}]` : hostname;
        const portPart = httpsPort === 443 ? '' : `:${httpsPort}`;
        const location = `https://${hostPart}${portPart}${req.url || '/'}`;

        // 301 for GET/HEAD; 308 keeps the method and body for e.g. form POSTs
        const status = req.method === 'GET' || req.method === 'HEAD' ? 301 : 308;
        res.writeHead(status, { Location: location, Connection: 'close' });
        res.end();
    });

    server.on('error', (err) => log(`[https-redirect] HTTP redirect server error: ${err.message}`));
    server.listen(httpPort, host, () => log(`[https-redirect] http://localhost:${httpPort} -> https://localhost:${httpsPort}`));
    return server;
}
