import { fail, redirect } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export const actions = {
    default: async ({ request, fetch, cookies }) => {
        const data = await request.formData();
        const username = data.get('username');
        const password = data.get('password');

        let response, result;
        try {
            response = await fetch(api('/api/login'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            result = await response.json();
        } catch (err) {
            console.error('Login request failed:', err.message);
            return fail(500, { message: 'Could not reach the server. Please try again.', error: true });
        }

        if (!response.ok || !result.success) {
            return fail(response.status, { message: result.message, error: true });
        }

        cookies.set('temp_user', String(username), {
            path: '/',
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            maxAge: 300
        });
        throw redirect(303, '/login/2fa');
    }
};
