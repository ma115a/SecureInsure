import { error, fail } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

/** @type {import('./$types').PageServerLoad} */
export async function load({ fetch }) {
    const response = await fetch(api('/api/users'));

    if (!response.ok) {
        console.error('Users load failed:', response.status);
        throw error(500, 'Could not load users');
    }

    const { users = [] } = await response.json();
    return { users };
}

export const actions = {
    default: async ({ request, fetch }) => {
        const data = await request.formData();

        const name = data.get('name');
        const lastname = data.get('lastname');
        const username = data.get('username');
        const password = data.get('password');
        const email = data.get('email');
        const confirmPassword = data.get('confirmPassword');
        const admin = 1; // this form creates administrators

        if (password !== confirmPassword) {
            return fail(400, { message: 'Passwords do not match', error: true });
        }

        try {
            const response = await fetch(api('/api/admin/users'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, lastname, username, password, email, admin })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                return fail(response.status, { message: result.message, error: true });
            }

            return { success: true, message: 'User created successfully' };
        } catch (err) {
            console.error('Create admin failed:', err.message);
            return fail(500, { message: 'Could not reach the server. Please try again.', error: true });
        }
    }
};
