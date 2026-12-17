import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import { startHttpRedirect } from './https-redirect.js';

const HTTPS_PORT = Number(process.env.PORT || 5173);
const HTTP_PORT = Number(process.env.HTTP_PORT || 5080);

/** Dev only: answer plain HTTP on HTTP_PORT with a redirect to the HTTPS dev server. */
function httpToHttpsRedirect() {
    return {
        name: 'http-to-https-redirect',
        apply: 'serve',
        configureServer(server) {
            const redirect = startHttpRedirect({ httpPort: HTTP_PORT, httpsPort: HTTPS_PORT, host: 'localhost' });
            server.httpServer?.on('close', () => redirect.close());
        }
    };
}

export default defineConfig({
    plugins: [tailwindcss(), sveltekit(), httpToHttpsRedirect()],
    server: {
        https: {
            key: fs.readFileSync(path.resolve(__dirname, '../key.pem')),
            cert: fs.readFileSync(path.resolve(__dirname, '../cert.pem'))
        },
        port: HTTPS_PORT,
        strictPort: true
        // No /api proxy: server-side code calls the backend directly via BACKEND_URL ($lib/server/backend.js)
    }
});
