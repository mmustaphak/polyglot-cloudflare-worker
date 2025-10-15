import { env } from 'cloudflare:workers';
import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources';

export type GetChatCompletionParams = {
	text: string;
	language: string;
};

const openai = new OpenAI({
	baseURL: env.GEMINI_BASE_URL,
	apiKey: env.GEMINI_API_KEY,
});

export async function getChatCompletion({ text, language }: GetChatCompletionParams) {
	if (!text || !language) {
		throw Error('Both text and language must be provided');
	}

	const supportedLanguages = ['french', 'spanish', 'japanese'];
	if (!supportedLanguages.includes(language.toLocaleLowerCase())) {
		throw Error('Language not supported please use supported language');
	}

	const messages: ChatCompletionMessageParam[] = [
		{
			role: 'system',
			content:
				'You are a translation assistant, you are able to translate from English to any language using simple vocabulary anyone could understand. Be very concise reply only in plain text. If you are given gibberish, reply with a cheeky response',
		},
	];

	messages.push({ role: 'user', content: `Translate "${text}", to "${language}"` });

	const response = await openai.chat.completions.create({
		model: 'gemini-2.0-flash',
		messages,
	});

	return response.choices[0].message.content;
}
