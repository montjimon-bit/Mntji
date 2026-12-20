import { GoogleGenAI } from '@google/genai';
import { HttpError } from './http.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

let client: GoogleGenAI | null = null;
function ai() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new HttpError(503, 'ai_unavailable');
  return (client ??= new GoogleGenAI({ apiKey: key }));
}

export async function generate(opts: {
  system: string;
  contents: { role: 'user' | 'model'; text: string }[];
  json?: boolean;
  maxTokens?: number;
}) {
  try {
    const r = await ai().models.generateContent({
      model: MODEL,
      contents: opts.contents.map((c) => ({ role: c.role, parts: [{ text: c.text }] })),
      config: {
        systemInstruction: opts.system,
        maxOutputTokens: opts.maxTokens ?? 800,
        temperature: 0.6,
        ...(opts.json ? { responseMimeType: 'application/json' } : {}),
      },
    });
    const text = r.text?.trim();
    if (!text) throw new Error('empty');
    return text;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    console.error('gemini', e);
    throw new HttpError(502, 'ai_error');
  }
}
