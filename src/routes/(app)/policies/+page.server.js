import { error } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export async function load({ fetch }) {
    const response = await fetch(api('/api/policies'));

    if (!response.ok) {
        console.error('Policies load failed:', response.status);
        throw error(500, 'Could not load policies');
    }

    const { policies } = await response.json();
    return { policies };
}
