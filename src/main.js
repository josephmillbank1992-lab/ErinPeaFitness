import { inject } from '@vercel/analytics';
import './style.css';
import { homeV2, resultsV2, wireRedesign } from './redesign.js';
if(import.meta.env.VITE_ANALYTICS_ENABLED === 'true') inject({mode:'production'});
const email='Equilibrio.byerin@gmail.com';
const instagram='https://www.instagram.com/erinpea_fitness/';
const img=(name,alt,cls='')=>`<img class="${cls}" src="/images/${name}.webp" alt="${alt}" loading="lazy">`;
const button=(text,href,cls='')=>`<a class="button ${cls}" href="${href}">${text}</a>`;
const home=homeV2;
const form=`<section class="section enquiry" id="enquire"><div><span class="eyebrow">LET’S START WITH YOU</span><h2>Let’s talk about your goals.</h2><p>Share a little about your goals, or request a consultation call. Erin will be in touch to discuss the next step.</p><p>Prefer to message?<br><a href="mailto:${email}">Email Erin</a> or <a href="${instagram}" target="_blank" rel="noopener noreferrer">find her on Instagram</a>.</p><p class="preview-note">Preview: email delivery is awaiting verification. You can contact Erin directly using the links above.</p></div><form id="enquiry-form"><input type="hidden" name="_subject" value="Equilibrio Coaching website enquiry"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><div class="honeypot" aria-hidden="true"><label>Leave this field empty<input name="_honey" tabindex="-1" autocomplete="off"></label></div><label>Your name<input name="name" autocomplete="name" maxlength="120" required></label><label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label>I’m interested in<select name="interest" required><option value="">Choose an option</option><option>1:1 Online Coaching — Level Up</option><option>Hybrid & competition goals</option><option>Training plan only</option><option>A consultation call</option><option>I’m not sure yet</option></select></label><label>A little about your goals<textarea name="message" rows="4" maxlength="3000" placeholder="What would you like to work towards? Please leave medical details out of this form." required></textarea></label><label class="consent"><input type="checkbox" name="consent" value="I agree to be contacted about my enquiry" required><span>I agree to Erin using these details to respond to my enquiry. <button type="button" class="privacy-open">Privacy information</button></span></label><button class="button dark" type="submit">Send enquiry</button><p id="form-status" role="status" aria-live="polite"></p></form></section>`;
const coaching=`<section class="page-intro section"><span class="eyebrow">COACHING WITH EQUILIBRIO</span><h1>Coaching around<br>your real life.</h1><p>Build a body you feel confident in — and a routine you can keep. Strength, body recomposition and hybrid fitness, with longevity at the heart of it.</p>${button('Enquire about coaching','#enquire')}</section><section class="programme section" id="level-up"><div><span class="eyebrow">1:1 ONLINE COACHING</span><h2>Level Up. For the long run.</h2><p>For busy women ready to step out of the stop-start cycle. Build strength, confidence and healthy habits with coaching around your real life.</p><ul class="feature-list"><li>A plan around your goals and lifestyle</li><li>Guidance with training and nutrition</li><li>Support and accountability</li><li>Habits and understanding that last</li></ul>${button('Ask about Level Up','#enquire','dark')}</div>${img('erin-lifting','Erin preparing to lift a weight plate')}</section><section class="section split-offers"><article id="hybrid">${img('erin-hybrid','Erin competing in a hybrid fitness event')}<span class="eyebrow">STRENGTH + ENDURANCE</span><h2>Your next<br><em>challenge.</em></h2><p>First HYROX? A new competition goal? Bring together strength and fitness with a coach who knows the start line. Talk to Erin about building towards your event.</p><a class="text-link interest-link" data-interest="Hybrid & competition goals" href="#enquire">Discuss your competition goals</a></article><article id="plan-only">${img('erin-training','Erin demonstrating a dumbbell exercise')}<span class="eyebrow">TRAINING PLAN ONLY</span><h2>A plan.<br><em>A clear direction.</em></h2><p>Want a training plan without ongoing coaching? Ask Erin about the plan-only option and what’s included.</p><p class="subtle">Online purchasing will be available once the plan details and checkout are confirmed.</p><a class="text-link interest-link" data-interest="Training plan only" href="#enquire">Ask about a training plan</a></article></section><section class="section process"><span class="eyebrow">GETTING STARTED</span><h2>A simple start. A stronger you.</h2><div class="steps"><div><h3>Tell Erin about you</h3><p>Your goals, your week and what you’d like help with.</p></div><div><h3>Talk it through</h3><p>Ask questions and discuss which coaching option fits.</p></div><div><h3>Find your direction</h3><p>Agree the right next step together before you begin.</p></div></div><div class="call-actions"><a class="button" href="https://calendly.com/erinpalomba22/client-call" target="_blank" rel="noopener noreferrer">Book a consultation call</a><a class="plain-link interest-link" data-interest="A consultation call" href="#enquire">No suitable time? Request a call</a></div></section><section class="section faqs"><span class="eyebrow">A FEW THINGS YOU MIGHT BE WONDERING</span><h2>Before you begin.</h2><details><summary>Can coaching fit around a busy job?</summary><p>That’s the aim. Tell Erin about your week so you can discuss a realistic way of training around it.</p></details><details><summary>Can I work towards strength or body recomposition?</summary><p>Yes. Erin’s background includes strength training, bodybuilding and hybrid fitness. Share your goals so she can explain the right approach.</p></details><details><summary>How much is coaching?</summary><p>Contact Erin for current package details and pricing, so you can understand what’s included before committing.</p></details><details><summary>Can I book a call?</summary><p>Select “A consultation call” in the enquiry form and Erin can arrange a time with you.</p></details></section>${form}`;
const results=resultsV2;
const path=location.pathname.replace(/\/$/,'');
const current=path==='/coaching'?coaching:path==='/client-results'?results:home;
document.querySelector('#app').innerHTML=`<a class="skip" href="#main">Skip to content</a><header class="site-header"><a class="brand" href="/" aria-label="Equilibrio Coaching home"><span class="brand-name">equilibrio<span class="brand-mark">✳</span></span><span class="brand-sub">COACHING BY ERIN</span></a><button class="menu-toggle" aria-expanded="false" aria-controls="navigation">Menu</button><nav id="navigation" aria-label="Main navigation"><a href="/">Home</a><a href="/coaching/">Coaching</a><a href="/client-results/">Client Results</a>${button('Let’s talk','/coaching/#enquire','small')}</nav></header><main id="main">${current}</main><footer><div class="footer-top"><a class="brand" href="/"><span class="brand-name">equilibrio✳</span><span class="brand-sub">COACHING BY ERIN</span></a><p>Strength. Confidence. Balance.<br>For the long run.</p><div><a href="mailto:${email}">Email Erin</a><a href="${instagram}" target="_blank" rel="noopener noreferrer">Instagram</a></div></div><div class="footer-bottom"><span>© 2026 Equilibrio Coaching by Erin</span><button class="privacy-open">Privacy & enquiries</button><a href="https://thewebsitemill.co.uk" target="_blank" rel="noopener noreferrer">Website by The Website Mill</a></div></footer><dialog id="privacy" aria-label="Privacy and enquiry information"><button class="privacy-close" aria-label="Close privacy information">Close</button><h2>Privacy & enquiries</h2><p>The enquiry form sends your name, email and message to Erin via FormSubmit so she can respond. Please avoid sharing medical or sensitive information here.</p><p>Your details are used to discuss coaching, not to subscribe you to marketing. To ask about your information, contact <a href="mailto:${email}">${email}</a>.</p><p>FormSubmit processes the submission. Read <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noopener noreferrer">FormSubmit’s privacy policy</a>. This preview does not run visitor analytics.</p></dialog>`;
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
if(location.hash)requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView());
