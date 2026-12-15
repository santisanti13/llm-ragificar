import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const VOICES = new Set(['nova', 'alloy', 'shimmer', 'coral', 'sage', 'ash']);
const MAX_CHARS = 3500;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    // Paid narration: only signed-in users
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(
      authHeader.replace('Bearer ', ''),
    );
    if (claimsError || !claimsData?.claims?.sub) return json({ error: 'Unauthorized' }, 401);

    const body = await req.json().catch(() => null);
    const text = body?.text;
    const voice = body?.voice ?? 'nova';
    if (typeof text !== 'string' || !text.trim() || text.length > MAX_CHARS) {
      return json({ error: `text required (max ${MAX_CHARS} chars)` }, 400);
    }
    if (typeof voice !== 'string' || !VOICES.has(voice)) return json({ error: 'Invalid voice' }, 400);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) return json({ error: 'Narración no configurada' }, 500);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini-tts',
        input: text,
        voice,
        instructions:
          'Habla en español con voz cálida, suave y agradable. Tono pausado, natural y orgánico, como una narración editorial relajada. Evita sonar robótico.',
        stream_format: 'sse',
        response_format: 'pcm',
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('tts-blog upstream error:', response.status, errText);
      const status = response.status === 429 || response.status === 402 ? response.status : 502;
      return json({ error: 'No se pudo generar el audio' }, status);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (e) {
    console.error('tts-blog error:', (e as Error).message);
    return json({ error: 'Error interno' }, 500);
  }
});
