import { config } from '../config.js';

export const localProvider = {
  name: 'local',

  async optimize(prompt, systemPrompt) {
    const baseUrl = config.localBaseUrl.replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.localModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Local API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  },
};
