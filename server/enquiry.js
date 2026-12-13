import { randomUUID } from 'node:crypto';
import { site } from '../src/site.js';

export function createEnquiryHandler({ fetchImpl = fetch, timeoutMs = 45000, log = console.info } = {}) {
  return async request => {
    const id = 'EQ-' + randomUUID().slice(0, 8).toUpperCase();
    const reply = (status, code) => Response.json({ ok: status === 200, code, reference: id }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(status === 405 ? { Allow: 'POST' } : {}) } });
    if (request.method !== 'POST') return reply(405, 'method_not_allowed');
    const origin = new URL(request.url).origin;
    if (request.headers.get('origin') !== origin) return reply(403, 'invalid_origin');
    if (!request.headers.get('content-type')?.includes('application/json')) return reply(415, 'invalid_content_type');
    let fields;
    try {
      const text = await request.text();
      if (text.length > 8192) return reply(413, 'too_large');
      fields = JSON.parse(text);
    } catch { return reply(400, 'invalid_fields'); }
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return reply(400, 'invalid_fields');
    if (fields._honey) return reply(400, 'invalid_fields');
    const clean = (value, max) => typeof value === 'string' && value.length <= max ? value.trim() : '';
    const name = clean(fields.name, 120), email = clean(fields.email, 254), message = clean(fields.message, 3000);
    const goal = clean(fields.goal, 120), interest = clean(fields.interest, 120);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || fields.consent !== true || !['home', 'coaching'].includes(fields.form)) return reply(400, 'invalid_fields');
    if (typeof fields.message !== 'string' || fields.message.length > 3000 || (fields.form === 'home' ? !goal : !interest || !message)) return reply(400, 'invalid_fields');
    const source = origin + (fields.form === 'home' ? '/' : '/coaching/');
    // Fixed destination and routing fields: visitors cannot add CCs, webhooks or recipients.
    const payload = { name, email, ...(goal ? { goal } : {}), ...(interest ? { interest } : {}), message, consent: 'I agree to be contacted about my enquiry', _replyto: email, _subject: `Equilibrio Coaching website enquiry [${id}]`, _template: 'table', _captcha: 'false', _url: source };
    const started = Date.now();
    try {
      const upstream = await fetchImpl('https://formsubmit.co/ajax/' + site.email, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', Origin: origin, Referer: source }, body: JSON.stringify(payload), signal: AbortSignal.timeout(timeoutMs) });
      let result;
      try { result = await upstream.json(); } catch { result = {}; }
      const accepted = upstream.ok && (result.success === true || result.success === 'true');
      const code = accepted ? 'accepted' : /needs? activation|activate (your|this) form/i.test(result.message || '') ? 'activation_required' : 'delivery_unconfirmed';
      log(JSON.stringify({ event: 'enquiry', reference: id, code, upstreamStatus: upstream.status, elapsedMs: Date.now() - started }));
      return reply(accepted ? 200 : code === 'activation_required' ? 503 : 502, code);
    } catch (error) {
      log(JSON.stringify({ event: 'enquiry', reference: id, code: 'delivery_unconfirmed', error: error.name, elapsedMs: Date.now() - started }));
      return reply(504, 'delivery_unconfirmed');
    }
  };
}
