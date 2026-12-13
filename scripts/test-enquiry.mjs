import test from 'node:test';
import assert from 'node:assert/strict';
import { sendEnquiry, wireEnquiryForms, enquiryMailto } from '../src/enquiry.js';
import { site } from '../src/site.js';

const fields = { name: 'A visitor', email: 'visitor@example.com', message: 'Keep this enquiry intact', interest: 'A consultation call', consent: 'I agree', botcheck: false };
class Data { constructor(form) { this.fields = form.fields || fields; } *[Symbol.iterator]() { yield* Object.entries(this.fields); } }

test('reconnected transport has one fixed form key, reply address and explicit form URL', async () => {
  let sent;
  const result = await sendEnquiry({ fields: { ...fields, access_key: 'attacker', ccemail: 'attacker@example.com', webhook: 'https://invalid.example' } }, async (url, options) => { sent = { url, fields: JSON.parse(options.body) }; return Response.json({ success: true }); }, Data, 'https://review.example/coaching/?tracking=123#enquire');
  assert.equal(result.ok, true); assert.equal(sent.fields.access_key, site.enquiryKey); assert.equal(sent.url, 'https://api.web3forms.com/submit');
  assert.equal(sent.fields.replyto, fields.email); assert.equal(sent.fields.source_url, 'https://review.example/coaching/');
  assert.equal(sent.fields.ccemail, undefined); assert.equal(sent.fields.webhook, undefined);
});

test('server errors, false success, invalid JSON and timeouts never claim acceptance or automatically retry', async () => {
  for (const provider of [() => Response.json({ success: true }, { status: 500 }), () => Response.json({ success: 'false' }), () => new Response('provider failed', { status: 500 }), () => { throw new DOMException('timed out', 'TimeoutError'); }]) {
    let calls = 0;
    await assert.rejects(() => sendEnquiry({}, async () => { calls++; return provider(); }, Data, 'https://review.example/'));
    assert.equal(calls, 1);
  }
});

test('provider rejection includes a traceable reference', async () => {
  await assert.rejects(() => sendEnquiry({}, async () => Response.json({ success: false, message: 'Invalid access key' }), Data, 'https://review.example/'), error => error.message === 'delivery_unconfirmed' && error.reference.startsWith('EQ-'));
});

test('fallback email draft preserves the enquiry and never changes recipient', () => {
  const draft = enquiryMailto({ fields }, 'EQ-TEST', Data); const url = new URL(draft);
  assert.equal(url.pathname, site.email); assert.match(url.searchParams.get('subject'), /EQ-TEST/); assert.ok(url.searchParams.get('body').includes(fields.message)); assert.ok(url.searchParams.get('body').includes(fields.email));
});

function fakeForm() {
  let listener; const direct = {}, status = { textContent: '', after(node) { this.direct = node; } }, button = { disabled: false, textContent: '' };
  const form = { fields, elements: { botcheck: { checked: false } }, querySelector: selector => selector.includes('status') ? status : button, hasAttribute: () => false, addEventListener: (_, fn) => { listener = fn; }, reset() { this.wasReset = true; } };
  return { form, status, button, direct, submit: () => listener({ preventDefault() {} }), root: { querySelectorAll: () => [form], createElement: () => direct } };
}

test('failure preserves the message and reveals a visitor-controlled email draft', async () => {
  const ui = fakeForm(); wireEnquiryForms(ui.root, async () => { throw new Error('delivery_unconfirmed'); }, Data);
  await ui.submit(); assert.equal(ui.form.wasReset, undefined); assert.equal(ui.button.disabled, false); assert.equal(ui.direct.hidden, false); assert.match(ui.direct.href, /^mailto:/); assert.match(ui.status.textContent, /avoid submitting it repeatedly/);
});

test('double-clicking sends once; only an accepted enquiry resets the fields', async () => {
  const ui = fakeForm(); let calls = 0, finish;
  wireEnquiryForms(ui.root, () => { calls++; return new Promise(resolve => { finish = resolve; }); }, Data);
  const first = ui.submit(); await ui.submit(); assert.equal(calls, 1); finish({ ok: true }); await first;
  assert.equal(ui.form.wasReset, true); assert.equal(ui.button.disabled, false); assert.equal(ui.direct.hidden, true);
});
