import { error } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export async function load({ fetch }) {
    const response = await fetch(api('/api/user/policies'));

    if (!response.ok) {
        console.error('User policies load failed:', response.status);
        throw error(response.status === 401 ? 401 : 500, 'Could not load your policies');
    }

    const { policies } = await response.json();
    return { policies };
}
