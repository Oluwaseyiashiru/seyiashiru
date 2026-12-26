// Run: node --experimental-strip-types index.test.mjs
import assert from 'node:assert/strict';

let handler, admin, rows, resendStatus, mail;
globalThis.Deno = { env: { get: (k) => (k === 'SUPABASE_URL' ? 'https://db.test' : 'key') }, serve: (h) => { handler = h; } };
globalThis.fetch = async (url, init) => {
  if (url.endsWith('/rpc/is_admin')) return admin === 401 ? Response.json({}, { status: 401 }) : Response.json(admin);
  if (url.includes('/learners?')) return Response.json(rows);
  assert.equal(url, 'https://api.resend.com/emails');
  mail = JSON.parse(init.body);
  return Response.json({}, { status: resendStatus });
};
console.error = () => {};
await import('./index.ts');

const id = '11111111-1111-4111-8111-111111111111';
const call = async (body, method = 'POST') => {
  mail = null;
  return (await handler(new Request('https://fn.test', { method, body: method === 'POST' ? JSON.stringify(body) : undefined }))).status;
};
const reset = () => { admin = true; rows = [{ name: '<b>Ada</b>', email: 'ada@example.com' }]; resendStatus = 200; };

reset();
assert.equal(await call({ userId: id, stage: 1 }), 200);
assert.deepEqual(mail.to, ['ada@example.com']);
assert.equal(mail.subject, "You're approved for Stage 1: Code Foundations");
assert.ok(!mail.html.includes('<b>Ada'));
assert.equal(await call(null, 'OPTIONS'), 204);
assert.equal(await call(null, 'GET'), 405);
for (const bad of [null, {}, { userId: 'x', stage: 1 }, { userId: id, stage: 4 }, { userId: id, stage: 'toString' }]) {
  assert.equal(await call(bad), 400); assert.equal(mail, null);
}
for (const no of [false, 401]) { admin = no; assert.equal(await call({ userId: id, stage: 1 }), 403); assert.equal(mail, null); }
reset(); rows = []; assert.equal(await call({ userId: id, stage: 1 }), 409); assert.equal(mail, null);
reset(); resendStatus = 401; assert.equal(await call({ userId: id, stage: 1 }), 502);
console.log('ok');
