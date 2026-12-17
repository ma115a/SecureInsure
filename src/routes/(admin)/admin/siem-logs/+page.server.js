import { error } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export async function load({ fetch }) {
    const response = await fetch(api('/api/siem/logs'));

    if (!response.ok) {
        console.error('SIEM logs load failed:', response.status);
        throw error(500, 'Could not load SIEM logs');
    }

    const { logs } = await response.json();
    return { logs };
}
