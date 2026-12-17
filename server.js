// Production entry point: serves the adapter-node build over HTTPS and redirects plain HTTP to it.
// Usage: npm run build && npm start   (configure via .env, see below)
import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startHttpRedirect } from './https-redirect.js';

const here = path.dirname(fileURLToPath(import.meta.url));

const HTTPS_PORT = Number(process.env.PORT || 5173);
const HTTP_PORT = Number(process.env.HTTP_PORT || 5080);
const HOST = process.env.HOST || undefined; // all interfaces by default
const TLS_KEY = process.env.TLS_KEY || path.resolve(here, '../key.pem');
const TLS_CERT = process.env.TLS_CERT || path.resolve(here, '../cert.pem');

// adapter-node builds request URLs as http:// unless told otherwise, which would break SvelteKit's
// CSRF origin check for form actions. We set the protocol header ourselves on every request below
// (overwriting anything a client sends), so this header is trustworthy. Must be set before import.
process.env.PROTOCOL_HEADER = 'x-forwarded-proto';

const { handler } = await import('./build/handler.js');

const server = https.createServer(
    { key: fs.readFileSync(TLS_KEY), cert: fs.readFileSync(TLS_CERT) },
    (req, res) => {
        req.headers['x-forwarded-proto'] = 'https';
        handler(req, res);
    }
);

server.listen(HTTPS_PORT, HOST, () => console.log(`SecureInsure running on https://localhost:${HTTPS_PORT}`));
startHttpRedirect({ httpPort: HTTP_PORT, httpsPort: HTTPS_PORT, host: HOST });
