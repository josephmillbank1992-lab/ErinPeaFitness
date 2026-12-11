import { inject } from '@vercel/analytics';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/fredoka/wght.css';
import './style.css';
import { renderPage } from './pages.js';
import { wireRedesign } from './redesign.js';
if(__SITE_INDEXABLE__ && import.meta.env.VITE_ANALYTICS_ENABLED === 'true') inject({mode:'production'});
const email='Equilibrio.byerin@gmail.com';
const path=location.pathname.replace(/\/$/,'');
// Built pages already contain their content. Development renders the same templates.
if (!document.querySelector('#main')) document.querySelector('#app').innerHTML=renderPage(location.pathname);
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);toggle.textContent=open?'Close':'Menu';});
nav.querySelectorAll('a').forEach(a=>{if(a.pathname.replace(/\/$/,'')===path)a.setAttribute('aria-current','page');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');toggle.textContent='Menu';}});
const privacy=document.querySelector('#privacy');
document.querySelectorAll('.privacy-open').forEach(b=>b.addEventListener('click',()=>privacy.showModal()));
document.querySelector('.privacy-close').addEventListener('click',()=>privacy.close());
document.querySelectorAll('[data-interest]').forEach(a=>a.addEventListener('click',()=>{document.querySelector('[name=interest]').value=a.dataset.interest;}));
document.querySelectorAll('#enquiry-form,[data-enquiry]').forEach(enquiry => {
  enquiry.addEventListener('submit', async event => {
    event.preventDefault();
    const status = enquiry.querySelector('#form-status,.form-status');
    const submit = enquiry.querySelector('[type=submit]');
    const quick = enquiry.classList.contains('quick-form');
    if (enquiry.elements._honey.value) return;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = '';
    try {
      const fields = Object.fromEntries(new FormData(enquiry));
      fields._replyto = fields.email;
      const response = await fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000), body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (/needs? activation|activate (your|this) form/i.test(result.message || '')) {
        status.textContent = 'The enquiry service is awaiting activation. Please email ' + email + ' directly. Your message is still here.';
        return;
      }
      if (!response.ok || !(result.success === true || result.success === 'true')) {
        throw new Error('Submission not confirmed');
      }
      status.textContent = 'Your enquiry has been submitted to the form service. If you don’t hear back, please email Erin directly.';
      enquiry.reset();
      if (quick) enquiry.dispatchEvent(new Event('enquiry:sent'));
    } catch {
      status.textContent = 'Your enquiry could not be confirmed. Please try again or email ' + email + '. Your message is still here.';
    } finally {
      submit.disabled = false;
      submit.textContent = quick ? 'Send to Erin' : 'Send enquiry';
    }
  });
});
wireRedesign();
if(location.hash)requestAnimationFrame(()=>{try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();}catch{/* Ignore a malformed fragment. */}});
