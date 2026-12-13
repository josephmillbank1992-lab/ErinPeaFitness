import { site } from './site.js';

export async function sendEnquiry(form, fetchImpl = fetch) {
  const values = Object.fromEntries(new FormData(form));
  const payload = { name: values.name, email: values.email, goal: values.goal || '', interest: values.interest || '', message: values.message || '', consent: Boolean(values.consent), _honey: values._honey || '', form: form.hasAttribute('data-enquiry') ? 'home' : 'coaching' };
  const response = await fetchImpl('/api/enquiry', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(55000) });
  const result = await response.json();
  if (!response.ok || result.ok !== true) {
    const error = new Error(result.code || 'delivery_unconfirmed');
    error.reference = result.reference;
    throw error;
  }
  return result;
}

export function wireEnquiryForms(root = document, transport = sendEnquiry) {
  root.querySelectorAll('#enquiry-form,[data-enquiry]').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (form.elements._honey.value) return;
      const status = form.querySelector('#form-status,.form-status');
      const submit = form.querySelector('[type=submit]');
      if (submit.disabled) return;
      const quick = form.hasAttribute('data-enquiry');
      submit.disabled = true;
      submit.textContent = 'Sending…';
      status.textContent = 'Sending your enquiry. Please keep this page open.';
      const slow = setTimeout(() => { status.textContent = 'The email service is taking a little longer. Please keep this page open.'; }, 8000);
      try {
        await transport(form);
        status.textContent = 'Thanks—your enquiry has been submitted. Erin will be in touch.';
        form.reset();
        if (quick) form.dispatchEvent(new Event('enquiry:sent'));
      } catch (error) {
        status.textContent = error.message === 'activation_required'
          ? `The email connection needs attention. Please email ${site.email} directly. Your message is still here.`
          : `We couldn’t confirm delivery. Please email ${site.email} before trying again, as your enquiry may still arrive. Your message is still here.`;
        if (error.reference) status.textContent += ` Reference: ${error.reference}.`;
      } finally {
        clearTimeout(slow);
        submit.disabled = false;
        submit.textContent = quick ? 'Send to Erin' : 'Send enquiry';
      }
    });
  });
}
