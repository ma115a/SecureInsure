import { fail, redirect } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export const actions = {
    default: async ({ request, fetch }) => {
        const data = await request.formData();

        const name = data.get('name');
        const lastname = data.get('lastname');
        const username = data.get('username');
        const password = data.get('password');
        const email = data.get('email');
        const confirmPassword = data.get('confirmPassword');

        if (password !== confirmPassword) {
            return fail(400, { message: 'Passwords do not match', error: true });
        }

        let response, result;
        try {
            response = await fetch(api('/api/register'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, lastname, username, password, email })
            });
            result = await response.json();
        } catch (err) {
            console.error('Register request failed:', err.message);
            return fail(500, { message: 'Could not reach the server. Please try again.', error: true });
        }

        if (!response.ok || !result.success) {
            return fail(response.status, { message: result.message, error: true });
        }

        throw redirect(303, '/login');
    }
};
