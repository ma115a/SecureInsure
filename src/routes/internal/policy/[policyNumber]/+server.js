import { error } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, fetch, locals }) {
    if (!locals.user) {
        throw error(401, 'Niste ulogovani');
    }

    const { policyNumber } = params;

    let response;
    try {
        // Serverski poziv prema Expressu. hooks.server.js će ovdje dodati token.
        response = await fetch(api(`/api/policy/download/${encodeURIComponent(policyNumber)}`));
    } catch (err) {
        console.error('Policy download failed:', err.message);
        throw error(500, 'Interna greška servera');
    }

    if (!response.ok) {
        throw error(response.status === 404 ? 404 : 500, 'Greška pri preuzimanju dokumenta');
    }

    return new Response(response.body, {
        headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="Policy_${policyNumber}.pdf"`
        }
    });
}
