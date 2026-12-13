import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiryHandler } from '../server/enquiry.js';
import { wireEnquiryForms } from '../src/enquiry.js';
import { site } from '../src/site.js';

const origin = 'https://review.example';
const fields = { name: 'Example enquiry', email: 'visitor@example.com', message: 'A private enquiry message', interest: 'A consultation call', consent: true, form: 'coaching' };
const request = (body = fields, options = {}) => new Request(origin + '/api/enquiry', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body), ...options });

test('one fixed recipient, validated source and safe reply address; no visitor routing overrides or personal logs', async () => {
  let sent; const logs = [];
  const handle = createEnquiryHandler({ log: value => logs.push(value), fetchImpl: async (url, options) => { sent = { url, options, fields: JSON.parse(options.body) }; return Response.json({ success: 'true' }); } });
  const response = await handle(request({ ...fields, _cc: 'attacker@example.com', _webhook: 'https://invalid.example', _url: 'https://invalid.example' }));
  assert.equal(response.status, 200); assert.equal((await response.json()).ok, true);
  assert.equal(sent.url, 'https://formsubmit.co/ajax/' + site.email);
  assert.equal(sent.fields._replyto, fields.email); assert.equal(sent.fields._url, origin + '/coaching/');
  assert.equal(sent.fields._cc, undefined); assert.equal(sent.fields._webhook, undefined);
  assert.ok(!logs.join('').includes(fields.email)); assert.ok(!logs.join('').includes(fields.message));
});

test('home goal enquiries support an optional message', async () => {
  const handle = createEnquiryHandler({ log() {}, fetchImpl: async () => Response.json({ success: true }) });
  assert.equal((await handle(request({ ...fields, form: 'home', goal: 'Build strength', message: '' }))).status, 200);
});

test('invalid requests are rejected without contacting the email provider', async () => {
  let calls = 0;
  const handle = createEnquiryHandler({ log() {}, fetchImpl: async () => { calls++; return Response.json({ success: true }); } });
  for (const body of [{ ...fields, email: 'bad' }, { ...fields, consent: false }, { ...fields, name: '' }, { ...fields, _honey: 'bot' }, { ...fields, message: 'x'.repeat(3001) }, { ...fields, form: 'elsewhere' }]) assert.equal((await handle(request(body))).status, 400);
  assert.equal((await handle(request(fields, { headers: { origin: 'https://elsewhere.example', 'content-type': 'application/json' } }))).status, 403);
  assert.equal((await handle(new Request(origin + '/api/enquiry'))).status, 405);
  assert.equal(calls, 0);
});

test('activation, provider errors, malformed responses and timeouts never report acceptance or retry', async () => {
  for (const [provider, expected] of [
    [() => Response.json({ success: 'false', message: 'This form needs Activation' }), 503],
    [() => Response.json({ success: true }, { status: 500 }), 502],
    [() => Response.json({ success: 'false' }), 502],
    [() => new Response('upstream failed', { status: 500 }), 502],
    [() => { throw new DOMException('timed out', 'TimeoutError'); }, 504],
  ]) {
    let calls = 0;
    const handle = createEnquiryHandler({ log() {}, fetchImpl: async () => { calls++; return provider(); } });
    const response = await handle(request());
    assert.equal(response.status, expected); assert.equal((await response.json()).ok, false); assert.equal(calls, 1);
  }
});

function fakeForm() {
  let listener; const status = { textContent: '' }, button = { disabled: false, textContent: '' };
  const form = { elements: { _honey: { value: '' } }, querySelector: selector => selector.includes('status') ? status : button, hasAttribute: () => false, addEventListener: (_, fn) => { listener = fn; }, reset() { this.wasReset = true; } };
  return { form, status, button, submit: () => listener({ preventDefault() {} }), root: { querySelectorAll: () => [form] } };
}
test('failed delivery retains the enquiry, restores the button and warns against duplicate retries', async () => {
  const ui = fakeForm(); wireEnquiryForms(ui.root, async () => { throw new Error('delivery_unconfirmed'); });
  await ui.submit(); assert.equal(ui.form.wasReset, undefined); assert.equal(ui.button.disabled, false); assert.match(ui.status.textContent, /may still arrive/);
});
test('double-clicking sends once; only accepted enquiries reset', async () => {
  const ui = fakeForm(); let calls = 0, finish;
  wireEnquiryForms(ui.root, () => { calls++; return new Promise(resolve => { finish = resolve; }); });
  const first = ui.submit(); await ui.submit(); assert.equal(calls, 1); finish({ ok: true }); await first;
  assert.equal(ui.form.wasReset, true); assert.equal(ui.button.disabled, false);
});
