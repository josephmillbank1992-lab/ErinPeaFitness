import { site } from './site.js';

export async function sendEnquiry(form, fetchImpl = fetch, Data = FormData, sourceUrl = globalThis.location?.href) {
  const values = Object.fromEntries(new Data(form));
  const reference = 'EQ-' + crypto.randomUUID().slice(0, 8).toUpperCase();
  const source = new URL(sourceUrl); source.hash = ''; source.search = '';
  const payload = { name: values.name, email: values.email, ...(values.goal ? { goal: values.goal } : {}), ...(values.interest ? { interest: values.interest } : {}), message: values.message || '', consent: values.consent, _honey: values._honey || '', _replyto: values.email, _subject: `Equilibrio Coaching website enquiry [${reference}]`, _template: 'table', _captcha: 'false', _url: source.href };
  try {
    const response = await fetchImpl('https://formsubmit.co/ajax/' + site.email, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(45000) });
    const result = await response.json();
    if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error(/needs? activation|activate (your|this) form/i.test(result.message || '') ? 'activation_required' : 'delivery_unconfirmed');
    return { ok: true, reference };
  } catch (error) { error.reference = reference; throw error; }
}

export function enquiryMailto(form, reference, Data = FormData) {
  const fields = Object.fromEntries(new Data(form));
  const body = [`Name: ${fields.name || ''}`, `Email: ${fields.email || ''}`, fields.interest ? `Interested in: ${fields.interest}` : '', fields.goal ? `Goal: ${fields.goal}` : '', '', fields.message || ''].filter(line => line !== undefined).join('\n');
  const query = new URLSearchParams({ subject: `Equilibrio Coaching enquiry${reference ? ` [${reference}]` : ''}`, body });
  return `mailto:${site.email}?${query}`;
}

export function wireEnquiryForms(root = document, transport = sendEnquiry, Data = FormData) {
  root.querySelectorAll('#enquiry-form,[data-enquiry]').forEach(form => {
    const status = form.querySelector('#form-status,.form-status');
    const direct = root.createElement('a');
    direct.className = 'button enquiry-direct';
    direct.textContent = 'Email this enquiry directly';
    direct.hidden = true;
    status.after(direct);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (form.elements._honey.value) return;
      const submit = form.querySelector('[type=submit]');
      if (submit.disabled) return;
      const quick = form.hasAttribute('data-enquiry');
      submit.disabled = true;
      submit.textContent = 'Sending…';
      direct.hidden = true;
      status.textContent = 'Sending your enquiry. Please keep this page open.';
      const slow = setTimeout(() => { status.textContent = 'The email service is taking a little longer. Please keep this page open.'; }, 8000);
      try {
        await transport(form);
        status.textContent = 'Thanks—your enquiry has been submitted. Erin will be in touch.';
        form.reset();
        if (quick) form.dispatchEvent(new Event('enquiry:sent'));
      } catch (error) {
        status.textContent = error.message === 'activation_required'
          ? 'The email connection needs attention. You can open an email draft below and send your enquiry directly to Erin.'
          : 'We couldn’t confirm delivery. Your enquiry may still arrive, so please avoid submitting it repeatedly. You can open an email draft below to contact Erin directly.';
        direct.href = enquiryMailto(form, error.reference, Data);
        direct.hidden = false;
        if (error.reference) status.textContent += ` Reference: ${error.reference}.`;
      } finally {
        clearTimeout(slow);
        submit.disabled = false;
        submit.textContent = quick ? 'Send to Erin' : 'Send enquiry';
      }
    });
  });
}
