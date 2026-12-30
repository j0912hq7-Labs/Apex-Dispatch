import { grade, clean } from './core.js';
import { stage } from './scene.js?v=copper';

const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const motion = find('#motion');
const unfold = find('#unfold');

try {
  const scene = stage(find('#stage'), { onReady: () => find('.stage').classList.add('live') });
  if (scene) {
    const updateMotion = () => {
      motion.classList.toggle('off', !scene.playing);
      motion.setAttribute('aria-label', scene.playing ? motion.dataset.pause : motion.dataset.play);
    };
    motion.addEventListener('click', () => { scene.toggle(); updateMotion(); });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', updateMotion);
    const swatches = all('[data-finish]');
    swatches.forEach(button => button.addEventListener('click', () => {
      scene.finish(button.dataset.finish);
      swatches.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    }));
    unfold.addEventListener('click', () => {
      const expanded = unfold.getAttribute('aria-pressed') !== 'true';
      unfold.setAttribute('aria-pressed', String(expanded));
      unfold.querySelector('span').textContent = expanded ? unfold.dataset.join : unfold.dataset.open;
      scene.unfold(expanded);
    });
    if (new URLSearchParams(location.search).has('still')) {
      scene.still(1.4, { open: .26, turn: -.14 });
    }
    updateMotion();
  }
} catch (error) {
  console.warn('Static poster:', error.message);
}

const line = find('#line');
const samples = JSON.parse(line.dataset.samples);
const tiers = all('[data-level]');
const providers = { S: 1, M: 2, L: 3, XL: 4 };
function updateTier() {
  const level = grade(line.value);
  root.dataset.tier = level;
  find('#tier').textContent = level;
  find('#seats').textContent = providers[level];
  tiers.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.level === level)));
}
line.addEventListener('input', updateTier);
line.addEventListener('focus', () => line.select());
tiers.forEach((button, index) => button.addEventListener('click', () => {
  line.value = samples[index];
  updateTier();
}));
line.value = samples[2];
updateTier();

const config = find('#md-config').textContent.trimEnd() + '\n';
find('.file-save').href = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(config);
const notice = find('#notice');
let timeout;
all('[data-copy]').forEach(button => {
  const target = find(button.dataset.copyTarget || '#prompt');
  button.addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(target.textContent);
      ok = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { ok = document.execCommand('copy'); } catch {}
      if (ok) selection.removeAllRanges();
      else target.scrollIntoView({ block: 'center' });
    }
    clearTimeout(timeout);
    notice.textContent = ok ? button.dataset.copy : notice.dataset.failure;
    timeout = setTimeout(() => { notice.textContent = ''; }, 2800);
  });
});

const slider = find('#hard');
function estimate() {
  const hard = Number(slider.value);
  const calls = (100 - hard) + 3 * hard;
  find('#hardOut').value = hard;
  find('#calls').value = calls;
  find('.us').style.setProperty('--w', calls / 4 + '%');
  find('#less').textContent = Math.round((400 - calls) / 4) + '%';
}
slider.addEventListener('input', estimate);
estimate();

const gate = find('.gate');
const labels = JSON.parse(gate.dataset.say);
const examples = JSON.parse(gate.dataset.ex);
const ask = find('#ask');
const verdict = find('#verdict');
const tabs = all('.tabs button');
function check(index = -1) {
  tabs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  const result = clean(ask.value);
  verdict.dataset.kind = result.error ? 'stop' : result.masked ? 'mask' : 'ok';
  verdict.querySelector('b').textContent = result.error ? labels[result.error] :
    result.masked ? labels.mask.replace('{n}', result.masked) : labels.ok;
  verdict.querySelector('code').textContent = result.masked ? result.text : '';
}
tabs.forEach((button, index) => button.addEventListener('click', () => {
  ask.value = examples[index];
  check(index);
}));
ask.addEventListener('input', () => check());
check(0);

const viewer = find('#viewer');
find('#expand').addEventListener('click', () => viewer.showModal());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });

const languages = all('.langs a');
const sections = [...document.querySelectorAll('main > section[id]')];
function syncLanguage() {
  const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .37).at(-1);
  const hash = current ? '#' + current.id : '';
  for (const link of languages) if (link.hash !== hash) link.hash = hash;
}
for (const link of languages) {
  link.hash = location.hash;
  for (const event of ['focus', 'pointerenter', 'pointerdown', 'click']) link.addEventListener(event, syncLanguage);
}
addEventListener('scrollend', syncLanguage);
addEventListener('hashchange', () => { for (const link of languages) link.hash = location.hash; });
