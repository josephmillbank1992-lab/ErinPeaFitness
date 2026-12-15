import { site } from './site.js';

const walkEnquiry = `mailto:${site.email}?subject=Community%20walks`;
const communityPhotos = [
  ['community-woodland', 'Equilibrio community group together on a tree-lined path', 'A little time outdoors.'],
  ['community-together', 'Erin and community members together with drinks', 'The people behind the progress.'],
  ['community-lakeside', 'Erin and a community walking group beside a lake', 'Fresh air. Good company.'],
  ['community-coffee', 'Erin and community members together outside a coffee shop', 'Time to catch up.'],
];

export const communityHome = `<section class="section community-home" id="community"><div class="community-copy"><span class="eyebrow">THE EQUILIBRIO COMMUNITY</span><h2>Move together.<br>Feel connected.</h2><p class="community-lead">A little fresh air. A good conversation. People in your corner.</p><p>Alongside coaching, Erin brings people together through community walks. A chance to get outdoors, have a chat and enjoy some time together.</p><span class="community-tag">Community walks with Erin</span><a class="button dark" href="${walkEnquiry}">Ask about the next walk</a><p class="community-detail">Ask Erin about upcoming walks and how to join.</p></div><div class="community-photos">${communityPhotos.map(([name, alt, caption], index) => `<figure><button type="button" class="community-photo-open" data-lightbox="/images/${name}.webp" data-caption="${caption} Photo supplied by Erin." aria-label="Enlarge photo: ${alt}"><img src="/images/${name}.webp" srcset="/images/${name}-640.webp 640w, /images/${name}.webp 1280w" sizes="(max-width:740px) ${index===0||index===3?88:42}vw, 25vw" alt="${alt}" loading="lazy"></button><figcaption>${caption}</figcaption></figure>`).join('')}</div></section>`;

export const communityCoaching = `<section class="section community-coaching" id="community"><div><span class="eyebrow">CONNECTION, TOO</span><h2>A community<br>in your corner.</h2><p>Erin also organises community walks: time outdoors, a chance to chat and a little connection beyond your training.</p><p>Get in touch to ask about the next walk and how to join.</p><a class="button dark" href="${walkEnquiry}">Ask about community walks</a><a class="text-link community-gallery-link" href="/#community">Meet the community</a></div><img src="/images/community-lakeside.webp" srcset="/images/community-lakeside-640.webp 640w, /images/community-lakeside.webp 1280w" sizes="(max-width:740px) 88vw, 44vw" alt="Erin and community members together beside a lake on a walk" loading="lazy"></section>`;
