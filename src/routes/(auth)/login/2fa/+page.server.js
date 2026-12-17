import { fail, redirect } from '@sveltejs/kit';
import { api } from '$lib/server/backend';

export const actions = {
    default: async ({ request, fetch, cookies }) => {
        const data = await request.formData();
        const username = data.get('username');
        const code = data.get('code');

        let response, result;
        try {
            response = await fetch(api('/api/check-2fa'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, code })
            });
            result = await response.json();
        } catch (err) {
            console.error('2FA request failed:', err.message);
            return fail(500, { message: 'Could not reach the server. Please try again.', error: true });
        }

        if (!response.ok || !result.success) {
            return fail(response.status, { message: result.message, error: true });
        }

        cookies.delete('temp_user', { path: '/' });
        cookies.set('session', result.token, {
            path: '/',
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            maxAge: 60 * 60 * 24
        });

        throw redirect(303, '/');
    }
};
