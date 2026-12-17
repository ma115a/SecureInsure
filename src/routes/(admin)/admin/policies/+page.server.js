import { error, fail } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export async function load({ fetch }) {
    const response = await fetch(api('/api/policies'));

    if (!response.ok) {
        console.error('Admin policies load failed:', response.status);
        throw error(500, 'Could not load policies');
    }

    const { policies } = await response.json();
    return { policies };
}

export const actions = {
    default: async ({ request, fetch }) => {
        const data = await request.formData();

        const name = data.get('name');
        const basePrice = data.get('price');
        const baseCoverage = data.get('coverage');
        const description = data.get('description');
        const type = data.get('policyType');
        const validFor = parseInt(data.get('validityDays'));

        try {
            const response = await fetch(api('/api/add-policy'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, basePrice, baseCoverage, description, type, validFor })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                return fail(response.status, { message: result.message, error: true });
            }

            return { success: true, message: 'Policy added successfully' };
        } catch (err) {
            console.error('Add policy failed:', err.message);
            return fail(500, { message: 'Could not reach the server. Please try again.', error: true });
        }
    }
};
