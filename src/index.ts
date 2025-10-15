import { getChatCompletion, type GetChatCompletionParams } from './AI';
/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env, ctx): Promise<Response> {
		if (request.method === 'OPTIONS') {
			const corsHeaders = new Headers({
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'POST',
				'Access-Control-Allow-Headers': 'Content-Type',
			});
			return new Response(null, { headers: corsHeaders });
		}

		const headers = new Headers({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });

		if (request.method != 'POST') {
			return new Response(JSON.stringify({ messages: 'Only POST request are allowed' }), {
				headers: headers,
				status: 405,
			});
		}

		try {
			const data = Object.fromEntries(await request.formData());
			const AIresponse = await getChatCompletion(data as GetChatCompletionParams);
			return new Response(JSON.stringify({ message: AIresponse }), { headers });
		} catch (err: unknown) {
			if (err instanceof Error) {
				return new Response(JSON.stringify({ error: err.message }), { status: 400, headers });
			} else {
				console.error('Unexpected Error: ', err);
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500, headers });
			}
		}
	},
} satisfies ExportedHandler<Env>;
