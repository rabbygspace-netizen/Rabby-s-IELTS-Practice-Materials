// Public Gemini proxy for Shobdo.
// The Gemini API key is read only from Supabase Edge Function secrets.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8'
};

const requestWindows = new Map<string, { start: number; count: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

function allowedPublishableKeys(): string[] {
  const values: string[] = [];
  const raw = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') values.push(...Object.values(parsed).filter((v): v is string => typeof v === 'string'));
    } catch { /* ignore malformed environment data */ }
  }
  const legacy = Deno.env.get('SUPABASE_ANON_KEY');
  if (legacy) values.push(legacy);
  return values;
}

function rateLimitKey(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  return req.headers.get('cf-connecting-ip') || forwarded.split(',')[0].trim() || 'unknown-client';
}

function withinLimit(key: string): boolean {
  const now = Date.now();
  const old = requestWindows.get(key);
  if (!old || now - old.start >= WINDOW_MS) {
    requestWindows.set(key, { start: now, count: 1 });
    return true;
  }
  old.count += 1;
  return old.count <= MAX_REQUESTS_PER_WINDOW;
}

function cleanJsonText(text: string): string {
  return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // Require the project's browser-safe publishable key, but never a user login.
  const suppliedKey = req.headers.get('apikey') || '';
  const validKeys = allowedPublishableKeys();
  if (!suppliedKey || !validKeys.includes(suppliedKey)) {
    return json({ error: 'Invalid public project key' }, 401);
  }

  const rateKey = rateLimitKey(req);
  if (!withinLimit(rateKey)) return json({ error: 'AI request limit reached. Try again in a minute.' }, 429);

  const geminiKey = Deno.env.get('GEMINI_API_KEY');
  if (!geminiKey) return json({ error: 'Gemini server secret is not configured in Supabase yet.' }, 503);

  let word = '';
  try {
    const body = await req.json();
    word = String(body?.word || '').trim();
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, 400);
  }
  if (!word || word.length > 80 || !/^[\p{L}\p{M}' -]+$/u.test(word)) {
    return json({ error: 'Enter one English word (up to 80 characters).' }, 400);
  }

  const capW = word.charAt(0).toUpperCase() + word.slice(1);
  const prompt = `Write a natural, clear AI Overview dictionary entry for the word "${word}" in English only.
Return ONLY valid JSON with this exact format:
{
  "overview": "${capW} (<part of speech>) means <clear, natural summary of primary and secondary meanings>.",
  "meanings": [
    {"label": "<Category label such as Physical, Figurative, Core, or General>", "definition": "<Clear, specific definition>"}
  ]
}
Rules:
- Match the exact style of a concise dictionary overview for "${word}".
- Provide 2 to 3 distinct, specific items under "meanings".
- Write naturally in plain English without meta-talk or generic templates.`;

  const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  let lastError = 'Gemini request failed';
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25_000);
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.25 }
        })
      }).finally(() => clearTimeout(timeout));

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        lastError = String(result?.error?.message || `Gemini HTTP ${response.status}`).slice(0, 300);
        continue;
      }
      const raw = result?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
      const parsed = JSON.parse(cleanJsonText(raw));
      const overview = String(parsed?.overview || '').trim();
      const meanings = Array.isArray(parsed?.meanings)
        ? parsed.meanings.slice(0, 3).map((m: any) => ({
            label: String(m?.label || '').trim(),
            definition: String(m?.definition || '').trim()
          })).filter((m: any) => m.definition)
        : [];
      if (overview || meanings.length) return json({ overview, meanings, model });
      lastError = 'Gemini returned an empty dictionary entry';
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Gemini request failed';
    }
  }
  return json({ error: lastError }, 502);
});
