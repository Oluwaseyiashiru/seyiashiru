// Emails a learner when the admin approves one of their stages. Called by the Learn Full Stack admin page.
// Needs one secret: RESEND_API_KEY. Deploy with verify_jwt off: the is_admin() call below checks the caller's token.
const APP_URL = 'https://oluwaseyiashiru.com/learnfullstack/';
const FROM = 'Learn Full Stack <learn@oluwaseyiashiru.com>';
const STAGES: Record<number, string> = { 1: 'Code Foundations', 2: 'Full Stack Web Developer', 3: 'Software Engineering' };
const CORS = {
  'Access-Control-Allow-Origin': 'https://oluwaseyiashiru.com',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const reply = (status: number, body: unknown) => Response.json(body, { status, headers: CORS });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });

  try {
    // Every database call runs as the caller, so the table rules still apply.
    const headers = {
      apikey: req.headers.get('apikey') ?? '',
      authorization: req.headers.get('authorization') ?? '',
      'content-type': 'application/json',
    };
    const rest = `${Deno.env.get('SUPABASE_URL')}/rest/v1`;

    const admin = await fetch(`${rest}/rpc/is_admin`, { method: 'POST', headers, body: '{}' });
    if (!admin.ok || (await admin.json()) !== true) return reply(403, { error: 'Admins only' });

    const { userId, stage } = (await req.json().catch(() => null)) ?? {};
    if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId) || !Object.hasOwn(STAGES, stage)) {
      return reply(400, { error: 'Bad userId or stage' });
    }

    const found = await fetch(
      `${rest}/learners?select=name,email,stage_access!inner(stage)&id=eq.${userId}&stage_access.stage=eq.${stage}&stage_access.status=eq.approved`,
      { headers },
    );
    if (!found.ok) throw new Error(`Learner lookup failed: ${found.status} ${await found.text()}`);
    const [learner] = await found.json();
    if (!learner) return reply(409, { error: 'That stage is not approved for this learner' });

    const title = `Stage ${stage}: ${STAGES[stage]}`;
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [learner.email],
        subject: `You're approved for ${title}`,
        text: `Hi ${learner.name},\n\nYou're approved for ${title}. Your lessons are open now.\n\nStart learning: ${APP_URL}\n\nSign in with this email address and we'll send you a sign-in link.\n\nOluwaseyi Ashiru\nLearn Full Stack`,
        html: `<p>Hi ${esc(learner.name)},</p><p>You're approved for <b>${title}</b>. Your lessons are open now.</p><p><a href="${APP_URL}">Start learning</a></p><p>Sign in with this email address and we'll send you a sign-in link.</p><p>Oluwaseyi Ashiru<br>Learn Full Stack</p>`,
      }),
    });
    if (!sent.ok) throw new Error(`Resend refused: ${sent.status} ${await sent.text()}`);
    return reply(200, { sent: true });
  } catch (e) {
    console.error(e); // shows in Supabase > Edge Functions > Logs
    return reply(502, { error: 'Email not sent' });
  }
});
